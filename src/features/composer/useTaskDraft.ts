import { computed, reactive, shallowRef, watch } from 'vue'
import { usePendingSave } from '@/shared/composables/usePendingSave'
import type { DateKey, Task, TaskPriority } from '@/domain'

const emptyDraft = () => ({
  title: '',
  dueDate: null as DateKey | null,
  priority: 'none' as TaskPriority,
  /** undefined: sin elegir, se usa el proyecto de la pantalla actual. */
  projectId: undefined as string | undefined,
})

const STORAGE_KEY = 'task-draft'

function readSaved(): Partial<ReturnType<typeof emptyDraft>> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
  } catch {
    return {}
  }
}

/**
 * Borrador de la tarea nueva, compartido por toda la app: se conserva al cerrar
 * el panel o cambiar de sección, por lo que nunca hay que preguntar si descartarlo.
 */
const draft = reactive({ ...emptyDraft(), ...readSaved() })

// También sobrevive a recargar o cerrar la app. No depende de IndexedDB, que es
// justo lo que puede estar fallando cuando hay que recargar.
watch(draft, (value) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  } catch {}
})

const hasDraft = computed(
  () =>
    draft.title.trim() !== '' ||
    draft.dueDate !== null ||
    draft.priority !== 'none' ||
    draft.projectId !== undefined,
)

/** Compartido como el borrador: cambiar de pantalla no permite enviarlo dos veces. */
const pendingSave = usePendingSave()

/** Última tarea añadida, para que la lista a la vista pueda mostrarla (TaskTabs). */
export const lastAddedTask = shallowRef<Task | null>(null)

export function useTaskDraft() {
  return { draft, hasDraft, pendingSave, clearDraft: () => Object.assign(draft, emptyDraft()) }
}
