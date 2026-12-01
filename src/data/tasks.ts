import {
  completionEventFor,
  confirmTask,
  createTask,
  isActive,
  markDeleted,
  type NewTaskInput,
  type Task,
  type TaskChanges,
  type TaskStatus,
  updateTask,
} from '@/domain'
import { db } from './db'
import { EntityNotFoundError } from './errors'

const notDeleted = (task: Task) => task.deletedAt === null

async function getExisting(id: string): Promise<Task> {
  const task = await db.tasks.get(id)
  if (!task || task.deletedAt !== null) throw new EntityNotFoundError('Tarea', id)
  return task
}

export const taskRepository = {
  async add(input: NewTaskInput): Promise<Task> {
    const task = createTask(input)
    await db.tasks.add(task)
    return task
  },

  /** Aplica cambios y registra un evento de finalización si corresponde, de forma atómica. */
  update(id: string, changes: TaskChanges): Promise<Task> {
    return db.transaction('rw', db.tasks, db.completionEvents, async () => {
      const previous = await getExisting(id)
      const next = updateTask(previous, changes)
      await db.tasks.put(next)
      const event = completionEventFor(previous, next)
      if (event) await db.completionEvents.add(event)
      return next
    })
  },

  confirm(id: string): Promise<Task> {
    return db.transaction('rw', db.tasks, async () => {
      const next = confirmTask(await getExisting(id))
      await db.tasks.put(next)
      return next
    })
  },

  remove(id: string): Promise<Task> {
    return db.transaction('rw', db.tasks, async () => {
      const next = markDeleted(await getExisting(id), new Date())
      await db.tasks.put(next)
      return next
    })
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

  /** Tareas activas pendientes de organizar en Inbox. */
  inbox(): Promise<Task[]> {
    return db.tasks.where('location').equals('inbox').filter(isActive).toArray()
  },

  /** Tareas activas ya confirmadas: contenido de la vista principal. */
  overview(): Promise<Task[]> {
    return db.tasks.where('location').equals('overview').filter(isActive).toArray()
  },

  byProject(projectId: string): Promise<Task[]> {
    return db.tasks.where('projectId').equals(projectId).filter(notDeleted).toArray()
  },
}
