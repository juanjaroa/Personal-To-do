import { readonly, ref } from 'vue'

/** Tarea abierta en el drawer de detalle (estado compartido por toda la app). */
const openTaskId = ref<string | null>(null)

export function useTaskDetail() {
  return {
    openTaskId: readonly(openTaskId),
    openTask(id: string) {
      openTaskId.value = id
    },
    closeTask() {
      openTaskId.value = null
    },
  }
}
