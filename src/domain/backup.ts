/**
 * Copia de seguridad de todos los datos en un archivo JSON. Incluye también lo
 * eliminado lógicamente (deletedAt), para que una eliminación viaje con la copia.
 * Al importar se combina: nunca se borra nada y, si un registro está en ambos
 * lados, gana el más reciente.
 */
import { isValidDateKey } from './dates'
import type { BaseEntity } from './entity'
import { PROJECT_ICONS, type Project } from './project'
import {
  type CompletionEvent,
  type Task,
  TASK_LOCATIONS,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from './task'

export const BACKUP_FORMAT = 1

export interface Backup {
  app: 'vinnie'
  format: number
  exportedAt: string
  tasks: Task[]
  projects: Project[]
  completionEvents: CompletionEvent[]
}

export class BackupError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'BackupError'
  }
}

export function createBackup(
  data: Pick<Backup, 'tasks' | 'projects' | 'completionEvents'>,
  now: Date = new Date(),
): Backup {
  return { app: 'vinnie', format: BACKUP_FORMAT, exportedAt: now.toISOString(), ...data }
}

/** Nombre del archivo: vinnie-copia-AAAA-MM-DD.json (fecha local). */
export function backupFileName(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `vinnie-copia-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`
}

type Json = Record<string, unknown>

const isObject = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const isString = (value: unknown): value is string => typeof value === 'string'
const isTimestamp = (value: unknown) => isString(value) && !Number.isNaN(Date.parse(value))
const oneOf = (values: readonly string[], value: unknown) => isString(value) && values.includes(value)

function isBaseEntity(value: Json): boolean {
  return (
    isString(value.id) &&
    value.id !== '' &&
    isTimestamp(value.createdAt) &&
    isTimestamp(value.updatedAt) &&
    (value.deletedAt === null || isTimestamp(value.deletedAt)) &&
    Number.isInteger(value.version) &&
    (value.version as number) >= 1
  )
}

function isTask(value: unknown): value is Task {
  return (
    isObject(value) &&
    isBaseEntity(value) &&
    isString(value.title) &&
    isString(value.notes) &&
    oneOf(TASK_STATUSES, value.status) &&
    oneOf(TASK_PRIORITIES, value.priority) &&
    oneOf(TASK_LOCATIONS, value.location) &&
    (value.dueDate === null || (isString(value.dueDate) && isValidDateKey(value.dueDate))) &&
    (value.projectId === null || isString(value.projectId))
  )
}

function toProject(value: unknown): Project | null {
  if (!isObject(value) || !isBaseEntity(value)) return null
  const icon = value.icon ?? null
  const valid =
    isString(value.name) &&
    isString(value.description) &&
    (value.color === null || (isString(value.color) && /^#[0-9a-f]{6}$/i.test(value.color))) &&
    (icon === null || oneOf(PROJECT_ICONS, icon))
  return valid ? ({ ...value, icon } as unknown as Project) : null
}

function isCompletionEvent(value: unknown): value is CompletionEvent {
  return isObject(value) && isString(value.id) && isString(value.taskId) && isTimestamp(value.completedAt)
}

const INVALID = 'El archivo no es una copia de Vinnie.'

/** Lee y valida el contenido de un archivo de copia. */
export function parseBackup(text: string): Backup {
  // Algunas apps añaden una marca BOM o espacios al pasar el archivo
  const content = text.replace(/^\uFEFF/, '').trim()
  if (content === '') throw new BackupError('El archivo está vacío.')
  let data: unknown
  try {
    data = JSON.parse(content)
  } catch {
    throw new BackupError('El archivo no es una copia de Vinnie: su contenido no se puede leer.')
  }
  if (!isObject(data) || data.app !== 'vinnie' || !Number.isInteger(data.format)) {
    throw new BackupError(INVALID)
  }
  if ((data.format as number) > BACKUP_FORMAT) {
    throw new BackupError('La copia es de una versión más nueva de Vinnie. Actualiza la app e inténtalo de nuevo.')
  }
  const { tasks, projects, completionEvents } = data
  if (!Array.isArray(tasks) || !Array.isArray(projects) || !Array.isArray(completionEvents)) {
    throw new BackupError(INVALID)
  }
  const validProjects = projects.map(toProject)
  if (!tasks.every(isTask) || validProjects.includes(null) || !completionEvents.every(isCompletionEvent)) {
    throw new BackupError('La copia está dañada: algunos datos no son válidos.')
  }
  return {
    app: 'vinnie',
    format: data.format as number,
    exportedAt: isString(data.exportedAt) ? data.exportedAt : '',
    tasks,
    projects: validProjects as Project[],
    completionEvents,
  }
}

/** Si el registro importado es más reciente que el guardado: más versión o, a igualdad, más tarde. */
export function isNewer(incoming: BaseEntity, current: BaseEntity): boolean {
  if (incoming.version !== current.version) return incoming.version > current.version
  return incoming.updatedAt > current.updatedAt
}
