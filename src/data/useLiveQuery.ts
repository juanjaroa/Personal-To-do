import { liveQuery, type Subscription } from 'dexie'
import { getCurrentScope, onScopeDispose, readonly, shallowRef, watch, type WatchSource } from 'vue'
import { reportStorageError } from './storageStatus'

/**
 * Expone el resultado de una consulta Dexie como estado reactivo de Vue.
 * Se vuelve a ejecutar automáticamente cuando cambian los datos consultados
 * y, si se indica `source`, cuando cambia esa fuente reactiva (p. ej. un id de ruta).
 */
export function useLiveQuery<T>(
  querier: () => T | Promise<T>,
  initialValue: T,
  source?: WatchSource,
) {
  const data = shallowRef<T>(initialValue)
  const error = shallowRef<unknown>(null)
  const loading = shallowRef(true)
  let subscription: Subscription | undefined

  function subscribe() {
    subscription?.unsubscribe()
    loading.value = true
    subscription = liveQuery(querier).subscribe({
      next: (value) => {
        data.value = value
        error.value = null
        loading.value = false
      },
      error: (err) => {
        // `loading` no cambia: un fallo de lectura no debe parecer una lista vacía.
        error.value = err
        reportStorageError(err)
      },
    })
  }

  if (source) watch(source, subscribe, { immediate: true })
  else subscribe()

  if (getCurrentScope()) onScopeDispose(() => subscription?.unsubscribe())

  return { data: readonly(data), error: readonly(error), loading: readonly(loading) }
}
