import { compareDueDate, compareForList, comparePriority, type Task } from './task'

/** Filtro de estado de la búsqueda. «pending» incluye las tareas en curso. */
export const STATUS_FILTERS = ['all', 'pending', 'in_progress', 'completed', 'archived'] as const
export type StatusFilter = (typeof STATUS_FILTERS)[number]

export const SORT_ORDERS = ['due', 'priority', 'recent'] as const
export type SortOrder = (typeof SORT_ORDERS)[number]

export interface TaskFilters {
  query?: string
  status?: StatusFilter
  /** undefined: cualquier proyecto; null: solo tareas sin proyecto. */
  projectId?: string | null
}

/** Minúsculas y sin tildes, para que «reunion» encuentre «Reunión». */
export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es')
}

/** Cada palabra de la búsqueda debe aparecer en el título o en las notas. */
export function matchesQuery(task: Task, query: string): boolean {
  const words = normalizeText(query).split(/\s+/).filter(Boolean)
  if (!words.length) return true
  const haystack = normalizeText(`${task.title}\n${task.notes}`)
  return words.every((word) => haystack.includes(word))
}

function matchesStatus(task: Task, status: StatusFilter): boolean {
  if (status === 'all') return true
  if (status === 'pending') return task.status === 'pending' || task.status === 'in_progress'
  return task.status === status
}

export function filterTasks(tasks: readonly Task[], filters: TaskFilters): Task[] {
  const { query = '', status = 'all', projectId } = filters
  return tasks.filter(
    (task) =>
      task.deletedAt === null &&
      matchesStatus(task, status) &&
      (projectId === undefined || task.projectId === projectId) &&
      matchesQuery(task, query),
  )
}

const comparators: Record<SortOrder, (a: Task, b: Task) => number> = {
  due: compareForList,
  priority: (a, b) =>
    comparePriority(a, b) || compareDueDate(a, b) || b.createdAt.localeCompare(a.createdAt),
  recent: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
}

/** Devuelve una copia ordenada. */
export function sortTasks(tasks: readonly Task[], order: SortOrder): Task[] {
  return [...tasks].sort(comparators[order])
}
