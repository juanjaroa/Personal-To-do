import type { DueGroup, TaskPriority } from '@/domain'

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
