import Dexie, { type EntityTable } from 'dexie'
import type { CompletionEvent, Project, Task } from '@/domain'

/**
 * Base de datos local (IndexedDB) mediante Dexie.
 * Solo se indexan los campos usados en consultas; IndexedDB no indexa
 * valores null, por eso deletedAt se filtra en memoria.
 * Cualquier cambio de esquema requiere una nueva versión con migración.
 */
export class AppDatabase extends Dexie {
  tasks!: EntityTable<Task, 'id'>
  projects!: EntityTable<Project, 'id'>
  completionEvents!: EntityTable<CompletionEvent, 'id'>

  constructor(name = 'personal-todo') {
    super(name)
    this.version(1).stores({
      tasks: 'id, status, location, projectId, updatedAt',
      projects: 'id, name',
      completionEvents: 'id, taskId, completedAt',
    })
  }
}

export const db = new AppDatabase()
