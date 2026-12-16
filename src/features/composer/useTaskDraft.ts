import { computed, reactive } from 'vue'
import type { DateKey, TaskPriority } from '@/domain'

const emptyDraft = () => ({
  title: '',
  dueDate: null as DateKey | null,
  priority: 'none' as TaskPriority,
  /** undefined: sin elegir, se usa el proyecto de la pantalla actual. */
  projectId: undefined as string | undefined,
})

/**
 * Borrador de la tarea nueva, compartido por toda la app: se conserva al cerrar
 * el panel o cambiar de sección, por lo que nunca hay que preguntar si descartarlo.
 */
const draft = reactive(emptyDraft())

const hasDraft = computed(
  () =>
    draft.title.trim() !== '' ||
    draft.dueDate !== null ||
    draft.priority !== 'none' ||
    draft.projectId !== undefined,
)

export function useTaskDraft() {
  return { draft, hasDraft, clearDraft: () => Object.assign(draft, emptyDraft()) }
}
