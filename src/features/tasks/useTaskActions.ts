import type { DateKey, Task, TaskStatus } from '@/domain'
import { taskRepository } from '@/data'
import { useToast } from '@/shared/composables/useToast'

/**
 * Acciones sobre una tarea, con su aviso. Ninguna pregunta antes de actuar:
 * las que hacen desaparecer la tarea de la vista se pueden deshacer.
 */
export function useTaskActions() {
  const toast = useToast()

  /** Ejecuta la operación; si falla, avisa y devuelve false. */
  async function attempt(operation: () => Promise<unknown>, errorMessage: string) {
    try {
      await operation()
      return true
    } catch {
      toast.show(errorMessage, 'error')
      return false
    }
  }

  async function changeStatus(task: Task, status: TaskStatus, message: string) {
    const previous = task.status
    const ok = await attempt(
      () => taskRepository.update(task.id, { status }),
      'No se pudo guardar el cambio',
    )
    if (!ok) return
    toast.show(message, 'info', {
      label: 'Deshacer',
      run: () =>
        attempt(() => taskRepository.undoStatus(task.id, previous), 'No se pudo deshacer el cambio'),
    })
  }

  return {
    complete: (task: Task) => changeStatus(task, 'completed', `«${task.title}» hecha`),
    archive: (task: Task) => changeStatus(task, 'archived', `«${task.title}» archivada`),
    reactivate: (task: Task) =>
      changeStatus(task, 'pending', `«${task.title}» vuelve a estar pendiente`),

    setDueDate: (task: Task, dueDate: DateKey | null) =>
      attempt(() => taskRepository.update(task.id, { dueDate }), 'No se pudo cambiar la fecha'),

    async remove(task: Task) {
      const ok = await attempt(() => taskRepository.remove(task.id), 'No se pudo eliminar la tarea')
      if (!ok) return
      toast.show(`«${task.title}» eliminada`, 'info', {
        label: 'Deshacer',
        run: () => attempt(() => taskRepository.restore(task.id), 'No se pudo recuperar la tarea'),
      })
    },
  }
}
