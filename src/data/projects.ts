import {
  createProject,
  markDeleted,
  normalizeProject,
  type NewProjectInput,
  type Project,
  type ProjectChanges,
  type ProjectDeletionMode,
  updateProject,
  updateTask,
} from '@/domain'
import { db } from './db'
import { EntityNotFoundError } from './errors'
import { watchStorage } from './storageStatus'

async function getExisting(id: string): Promise<Project> {
  const project = await db.projects.get(id)
  if (!project || project.deletedAt !== null) throw new EntityNotFoundError('Proyecto', id)
  return normalizeProject(project)
}

/*
 * Orden alfabético en español: IndexedDB ordena por código Unicode, que deja
 * las letras con tilde después de la «z» y las minúsculas tras las mayúsculas.
 * También ordena los números por su valor («Proyecto 2» antes que «Proyecto 10»).
 */
const byName = new Intl.Collator('es', { sensitivity: 'base', numeric: true })

export const projectRepository = {
  async add(input: NewProjectInput): Promise<Project> {
    const project = createProject(input)
    await watchStorage(db.projects.add(project))
    return project
  },

  update(id: string, changes: ProjectChanges): Promise<Project> {
    return watchStorage(db.transaction('rw', db.projects, async () => {
      const next = updateProject(await getExisting(id), changes)
      await db.projects.put(next)
      return next
    }))
  },

  /**
   * Elimina (lógicamente) el proyecto y, según el modo elegido,
   * elimina sus tareas o las deja sin proyecto. Todo en una transacción.
   */
  remove(id: string, mode: ProjectDeletionMode): Promise<void> {
    return watchStorage(db.transaction('rw', db.projects, db.tasks, async () => {
      const now = new Date()
      await db.projects.put(markDeleted(await getExisting(id), now))

      const tasks = await db.tasks
        .where('projectId')
        .equals(id)
        .filter((t) => t.deletedAt === null)
        .toArray()

      const updated = tasks.map((task) =>
        mode === 'delete-tasks' ? markDeleted(task, now) : updateTask(task, { projectId: null }, now),
      )
      await db.tasks.bulkPut(updated)
    }))
  },

  async get(id: string): Promise<Project | undefined> {
    const project = await db.projects.get(id)
    return project && project.deletedAt === null ? normalizeProject(project) : undefined
  },

  /** Proyectos activos ordenados por nombre, como en español (ver byName). */
  async all(): Promise<Project[]> {
    const projects = await db.projects.toArray()
    return projects
      .filter((p) => p.deletedAt === null)
      .map(normalizeProject)
      .sort((a, b) => byName.compare(a.name, b.name))
  },
}
