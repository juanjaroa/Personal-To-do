import type { DueGroup, SortOrder, StatusFilter, TaskPriority } from '@/domain'

/** Etiquetas visibles de los valores del dominio. */
export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  critical: 'Crítica',
  high: 'Alta',
  medium: 'Media',
  low: 'Baja',
  none: 'Sin prioridad',
}

export const DUE_GROUP_LABELS: Record<DueGroup, string> = {
  overdue: 'Vencidas',
  today: 'Hoy',
  upcoming: 'Próximas',
  undated: 'Sin fecha',
}

export const STATUS_FILTER_LABELS: Record<StatusFilter, string> = {
  all: 'Todas',
  pending: 'Pendientes',
  in_progress: 'En curso',
  completed: 'Hechas',
  archived: 'Archivadas',
}

export const SORT_ORDER_LABELS: Record<SortOrder, string> = {
  due: 'Fecha límite',
  priority: 'Prioridad',
  recent: 'Modificadas recientemente',
}
