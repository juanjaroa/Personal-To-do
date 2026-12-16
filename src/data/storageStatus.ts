import { readonly, ref } from 'vue'
import { db } from './db'

/**
 * Estado del almacenamiento local. IndexedDB puede quedarse bloqueada sin dar
 * ningún error (por ejemplo, si otra pestaña la retiene): las operaciones no
 * terminan nunca. Aquí se detecta para poder avisar en lugar de callar.
 */
export type StorageState = 'ok' | 'blocked' | 'error'

export const STORAGE_TIMEOUT_MS = 4000

const state = ref<StorageState>('ok')
const detail = ref('')
let checking = false

function describe(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error)
}

export function reportStorageError(error: unknown) {
  state.value = 'error'
  detail.value = describe(error)
}

/**
 * Vigila una operación sin alterarla: si tarda demasiado, marca el
 * almacenamiento como bloqueado, y como disponible en cuanto responde.
 */
export async function watchStorage<T>(operation: PromiseLike<T>): Promise<T> {
  const timer = setTimeout(() => {
    if (state.value !== 'ok') return
    state.value = 'blocked'
    detail.value = `Sin respuesta tras ${STORAGE_TIMEOUT_MS / 1000} s`
  }, STORAGE_TIMEOUT_MS)
  try {
    return await operation
  } finally {
    clearTimeout(timer)
    // Un error solo se descarta recargando: las vistas afectadas no se recuperan solas.
    if (state.value === 'blocked') {
      state.value = 'ok'
      detail.value = ''
    }
  }
}

/** Lectura mínima de todas las tablas para saber si la base de datos responde. */
export async function checkStorage(): Promise<void> {
  if (checking) return
  checking = true
  try {
    await watchStorage(
      db.transaction('r', db.tables, () => Promise.all(db.tables.map((table) => table.count()))),
    )
  } catch (error) {
    reportStorageError(error)
  } finally {
    checking = false
  }
}

export function useStorageStatus() {
  return { state: readonly(state), detail: readonly(detail) }
}
