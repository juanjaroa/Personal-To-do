import { isValidDateKey, type DateKey } from './dates'
import {
  type BaseEntity,
  createBaseEntity,
  newId,
  requireText,
  touch,
  ValidationError,
} from './entity'

export const TASK_STATUSES = ['pending', 'in_progress', 'completed', 'archived'] as const
export type TaskStatus = (typeof TASK_STATUSES)[number]

/** Ordenadas de mayor a menor prioridad. */
export const TASK_PRIORITIES = ['critical', 'high', 'medium', 'low', 'none'] as const
export type TaskPriority = (typeof TASK_PRIORITIES)[number]

/** Inbox es una ubicación de captura, independiente del estado de ejecución. */
export const TASK_LOCATIONS = ['inbox', 'overview'] as const
export type TaskLocation = (typeof TASK_LOCATIONS)[number]

export const DEFAULT_STATUS: TaskStatus = 'pending'
export const DEFAULT_PRIORITY: TaskPriority = 'none'

export interface Task extends BaseEntity {
  title: string
  notes: string
  status: TaskStatus
  priority: TaskPriority
  dueDate: DateKey | null
  projectId: string | null
  location: TaskLocation
}

/** Registro de cada finalización, para contar correctamente las reaperturas. */
export interface CompletionEvent {
  id: string
  taskId: string
  completedAt: string
}

export interface NewTaskInput {
  title: string
  notes?: string
  status?: TaskStatus
  priority?: TaskPriority
  dueDate?: DateKey | null
  projectId?: string | null
  location?: TaskLocation
}

export type TaskChanges = Partial<
  Pick<Task, 'title' | 'notes' | 'status' | 'priority' | 'dueDate' | 'projectId' | 'location'>
>

function validateDueDate(dueDate: DateKey | null): DateKey | null {
  if (dueDate !== null && !isValidDateKey(dueDate)) {
    throw new ValidationError('dueDate', 'La fecha límite no es válida')
  }
  return dueDate
}

/**
 * Ubicación al crear: solo las capturas rápidas (únicamente título) van a Inbox.
 * Si la tarea trae cualquier otro dato, ya está organizada y pasa a la vista general.
 */
export function initialLocation(input: NewTaskInput): TaskLocation {
  if (input.location) return input.location
  const hasDetails =
    (input.status ?? DEFAULT_STATUS) !== DEFAULT_STATUS ||
    (input.priority ?? DEFAULT_PRIORITY) !== DEFAULT_PRIORITY ||
    Boolean(input.dueDate) ||
    Boolean(input.projectId) ||
    Boolean(input.notes?.trim())
  return hasDetails ? 'overview' : 'inbox'
}

/** Crea una tarea con los valores predeterminados de Quick Add. */
export function createTask(input: NewTaskInput, now: Date = new Date()): Task {
  return {
    ...createBaseEntity(now),
    title: requireText(input.title, 'title', 'El título'),
    notes: input.notes ?? '',
    status: input.status ?? DEFAULT_STATUS,
    priority: input.priority ?? DEFAULT_PRIORITY,
    dueDate: validateDueDate(input.dueDate ?? null),
    projectId: input.projectId ?? null,
    location: initialLocation(input),
  }
}

export function updateTask(task: Task, changes: TaskChanges, now: Date = new Date()): Task {
  const normalized: TaskChanges = { ...changes }
  if (changes.title !== undefined) normalized.title = requireText(changes.title, 'title', 'El título')
  if (changes.dueDate !== undefined) normalized.dueDate = validateDueDate(changes.dueDate)
  return touch<Task>(task, normalized, now)
}

/** Confirmar una tarea la saca de Inbox y la pasa a la vista general. */
export function confirmTask(task: Task, now: Date = new Date()): Task {
  return task.location === 'inbox' ? updateTask(task, { location: 'overview' }, now) : task
}

/** Devuelve un evento si el cambio supone completar la tarea (incluida una reapertura previa). */
export function completionEventFor(
  previous: Task,
  next: Task,
  now: Date = new Date(),
): CompletionEvent | null {
  if (previous.status === 'completed' || next.status !== 'completed') return null
  return { id: newId(), taskId: next.id, completedAt: now.toISOString() }
}

/** Activa = visible en las vistas de trabajo (no completada, archivada ni eliminada). */
export function isActive(task: Task): boolean {
  return task.deletedAt === null && (task.status === 'pending' || task.status === 'in_progress')
}

export function isOverdue(task: Task, today: DateKey): boolean {
  return isActive(task) && task.dueDate !== null && task.dueDate < today
}

export function comparePriority(a: Task, b: Task): number {
  return TASK_PRIORITIES.indexOf(a.priority) - TASK_PRIORITIES.indexOf(b.priority)
}

/** Las tareas sin fecha van al final. */
export function compareDueDate(a: Task, b: Task): number {
  if (a.dueDate === b.dueDate) return 0
  if (a.dueDate === null) return 1
  if (b.dueDate === null) return -1
  return a.dueDate < b.dueDate ? -1 : 1
}

/** Grupos de la vista principal, en el orden en que se muestran. */
export const DUE_GROUPS = ['overdue', 'today', 'upcoming', 'undated'] as const
export type DueGroup = (typeof DUE_GROUPS)[number]

function dueGroupOf(task: Task, today: DateKey): DueGroup {
  if (task.dueDate === null) return 'undated'
  if (task.dueDate < today) return 'overdue'
  return task.dueDate === today ? 'today' : 'upcoming'
}

/** Por fecha límite, después por prioridad y, a igualdad, lo más reciente primero. */
export function compareForList(a: Task, b: Task): number {
  return compareDueDate(a, b) || comparePriority(a, b) || b.createdAt.localeCompare(a.createdAt)
}

/** Reparte las tareas activas por fecha límite; cada grupo queda ordenado. */
export function groupByDue(tasks: readonly Task[], today: DateKey): Record<DueGroup, Task[]> {
  const groups: Record<DueGroup, Task[]> = { overdue: [], today: [], upcoming: [], undated: [] }
  for (const task of tasks.filter(isActive).sort(compareForList)) {
    groups[dueGroupOf(task, today)].push(task)
  }
  return groups
}
