import { isTrashExpired, normalizeProject, type Project, restore, type Task, updateTask } from '@/domain'
import { db } from './db'
import { EntityNotFoundError } from './errors'
import { watchStorage } from './storageStatus'

/**
 * Papelera: tareas y proyectos eliminados lógicamente. Las tareas eliminadas
 * junto con su proyecto (mismo projectId y mismo deletedAt) van con él: se
 * restauran y se borran a la vez, y no se listan aparte.
 */
export interface TrashedProject {
  project: Project
  tasks: Task[]
}

export interface Trash {
  projects: TrashedProject[]
  tasks: Task[]
}

const byDeletedDesc = (a: { deletedAt: string | null }, b: { deletedAt: string | null }) =>
  (b.deletedAt ?? '').localeCompare(a.deletedAt ?? '')

const deletedWith = (project: Project) => (task: Task) =>
  task.deletedAt !== null && task.projectId === project.id && task.deletedAt === project.deletedAt

async function load(): Promise<Trash> {
  const projects = (await db.projects.filter((p) => p.deletedAt !== null).toArray()).map(normalizeProject)
  const tasks = await db.tasks.filter((t) => t.deletedAt !== null).toArray()
  const grouped = projects.sort(byDeletedDesc).map((project) => ({
    project,
    tasks: tasks.filter(deletedWith(project)),
  }))
  const inGroups = new Set(grouped.flatMap((g) => g.tasks.map((t) => t.id)))
  return { projects: grouped, tasks: tasks.filter((t) => !inGroups.has(t.id)).sort(byDeletedDesc) }
}

/** Borra de verdad tareas (con sus eventos de finalización) y proyectos. */
async function purge(taskIds: string[], projectIds: string[]) {
  await db.completionEvents.where('taskId').anyOf(taskIds).delete()
  await db.tasks.bulkDelete(taskIds)
  await db.projects.bulkDelete(projectIds)
}

const TABLES = [db.tasks, db.projects, db.completionEvents]

export const trashRepository = {
  list: load,

  async count(): Promise<number> {
    const { projects, tasks } = await load()
    return projects.length + tasks.length
  },

  /** Restaura una tarea; si su proyecto ya no existe, queda sin proyecto. */
  restoreTask(id: string): Promise<Task> {
    return watchStorage(
      db.transaction('rw', db.tasks, db.projects, async () => {
        const task = await db.tasks.get(id)
        if (!task || task.deletedAt === null) throw new EntityNotFoundError('Tarea', id)
        const now = new Date()
        let next = restore(task, now)
        if (next.projectId !== null) {
          const project = await db.projects.get(next.projectId)
          if (!project || project.deletedAt !== null) next = updateTask(next, { projectId: null }, now)
        }
        await db.tasks.put(next)
        return next
      }),
    )
  },

  /** Restaura un proyecto y las tareas que se eliminaron con él. */
  restoreProject(id: string): Promise<void> {
    return watchStorage(
      db.transaction('rw', db.tasks, db.projects, async () => {
        const project = await db.projects.get(id)
        if (!project || project.deletedAt === null) throw new EntityNotFoundError('Proyecto', id)
        const now = new Date()
        const tasks = await db.tasks.where('projectId').equals(id).filter(deletedWith(project)).toArray()
        await db.projects.put(restore(project, now))
        await db.tasks.bulkPut(tasks.map((t) => restore(t, now)))
      }),
    )
  },

  deleteTask(id: string): Promise<void> {
    return watchStorage(db.transaction('rw', TABLES, () => purge([id], [])))
  },

  deleteProject(id: string): Promise<void> {
    return watchStorage(
      db.transaction('rw', TABLES, async () => {
        const project = await db.projects.get(id)
        if (!project || project.deletedAt === null) return
        const tasks = await db.tasks.where('projectId').equals(id).filter(deletedWith(project)).toArray()
        await purge(tasks.map((t) => t.id), [id])
      }),
    )
  },

  empty(): Promise<void> {
    return watchStorage(
      db.transaction('rw', TABLES, async () => {
        const tasks = await db.tasks.filter((t) => t.deletedAt !== null).primaryKeys()
        const projects = await db.projects.filter((p) => p.deletedAt !== null).primaryKeys()
        await purge(tasks, projects)
      }),
    )
  },

  /** Borra lo que lleva más de 30 días en la papelera. Devuelve cuántos registros. */
  purgeExpired(now: Date = new Date()): Promise<number> {
    return watchStorage(
      db.transaction('rw', TABLES, async () => {
        const tasks = await db.tasks.filter((t) => isTrashExpired(t, now)).primaryKeys()
        const projects = await db.projects.filter((p) => isTrashExpired(p, now)).primaryKeys()
        await purge(tasks, projects)
        return tasks.length + projects.length
      }),
    )
  },
}
