import {
  completionEventFor,
  createTask,
  isActive,
  markDeleted,
  type NewTaskInput,
  restore,
  type Task,
  type TaskChanges,
  type TaskStatus,
  updateTask,
} from '@/domain'
import { db } from './db'
import { EntityNotFoundError } from './errors'
import { watchStorage } from './storageStatus'

const notDeleted = (task: Task) => task.deletedAt === null

/** Tarea hecha junto con el momento de su última finalización. */
export interface CompletedTask {
  task: Task
  completedAt: string
}

async function getExisting(id: string): Promise<Task> {
  const task = await db.tasks.get(id)
  if (!task || task.deletedAt !== null) throw new EntityNotFoundError('Tarea', id)
  return task
}

export const taskRepository = {
  async add(input: NewTaskInput): Promise<Task> {
    const task = createTask(input)
    await watchStorage(db.tasks.add(task))
    return task
  },

  /** Aplica cambios y registra un evento de finalización si corresponde, de forma atómica. */
  update(id: string, changes: TaskChanges): Promise<Task> {
    return watchStorage(db.transaction('rw', db.tasks, db.completionEvents, async () => {
      const previous = await getExisting(id)
      const next = updateTask(previous, changes)
      await db.tasks.put(next)
      const event = completionEventFor(previous, next)
      if (event) await db.completionEvents.add(event)
      return next
    }))
  },

  /**
   * Deshace un cambio de estado accidental. A diferencia de `update`, corrige
   * también el historial: borra la finalización deshecha y no registra otra.
   */
  undoStatus(id: string, previousStatus: TaskStatus): Promise<Task> {
    return watchStorage(db.transaction('rw', db.tasks, db.completionEvents, async () => {
      const current = await getExisting(id)
      const next = updateTask(current, { status: previousStatus })
      await db.tasks.put(next)
      if (current.status === 'completed' && previousStatus !== 'completed') {
        const events = await db.completionEvents.where('taskId').equals(id).sortBy('completedAt')
        const last = events.at(-1)
        if (last) await db.completionEvents.delete(last.id)
      }
      return next
    }))
  },

  remove(id: string): Promise<Task> {
    return watchStorage(db.transaction('rw', db.tasks, async () => {
      const next = markDeleted(await getExisting(id), new Date())
      await db.tasks.put(next)
      return next
    }))
  },

  /** Recupera una tarea eliminada. */
  restore(id: string): Promise<Task> {
    return watchStorage(db.transaction('rw', db.tasks, async () => {
      const task = await db.tasks.get(id)
      if (!task) throw new EntityNotFoundError('Tarea', id)
      const next = restore(task, new Date())
      await db.tasks.put(next)
      return next
    }))
  },

  async get(id: string): Promise<Task | undefined> {
    const task = await db.tasks.get(id)
    return task && notDeleted(task) ? task : undefined
  },

  all(): Promise<Task[]> {
    return db.tasks.filter(notDeleted).toArray()
  },

  byStatus(status: TaskStatus): Promise<Task[]> {
    return db.tasks.where('status').equals(status).filter(notDeleted).toArray()
  },

  /** Todas las tareas activas, sea cual sea su ubicación (Inbox u Overview). */
  active(): Promise<Task[]> {
    return db.tasks.where('status').anyOf('pending', 'in_progress').filter(isActive).toArray()
  },

  /** Tareas hechas, de la finalizada más recientemente a la más antigua. */
  async completed(): Promise<CompletedTask[]> {
    const tasks = await this.byStatus('completed')
    const events = await db.completionEvents.orderBy('completedAt').toArray()
    const lastCompletion = new Map(events.map((e) => [e.taskId, e.completedAt]))
    return tasks
      .map((task) => ({ task, completedAt: lastCompletion.get(task.id) ?? task.updatedAt }))
      .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
  },

  byProject(projectId: string): Promise<Task[]> {
    return db.tasks.where('projectId').equals(projectId).filter(notDeleted).toArray()
  },
}
