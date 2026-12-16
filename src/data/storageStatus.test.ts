import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'
import { db } from './db'
import {
  checkStorage,
  reportStorageError,
  STORAGE_TIMEOUT_MS,
  useStorageStatus,
  watchStorage,
} from './storageStatus'
import { taskRepository } from './tasks'
import { useLiveQuery } from './useLiveQuery'

const { state, detail } = useStorageStatus()

afterEach(() => vi.useRealTimers())

describe('storageStatus', () => {
  it('marca el bloqueo si no hay respuesta y se recupera al responder', async () => {
    vi.useFakeTimers()
    let finish!: (value: string) => void
    const result = watchStorage(new Promise<string>((resolve) => (finish = resolve)))

    vi.advanceTimersByTime(STORAGE_TIMEOUT_MS - 1)
    expect(state.value).toBe('ok')
    vi.advanceTimersByTime(1)
    expect(state.value).toBe('blocked')

    finish('listo')
    await expect(result).resolves.toBe('listo')
    expect(state.value).toBe('ok')
  })

  it('no altera los errores de la operación', async () => {
    await expect(watchStorage(Promise.reject(new Error('fallo')))).rejects.toThrow('fallo')
    expect(state.value).toBe('ok')
  })

  it('la conexión cerrada se vuelve a abrir sola y conserva los datos', async () => {
    const task = await taskRepository.add({ title: 'sigue aquí' })
    db.close({ disableAutoOpen: false })
    expect((await taskRepository.get(task.id))?.title).toBe('sigue aquí')
    await checkStorage()
    expect(state.value).toBe('ok')
  })

  it('un fallo de lectura se comunica y no se presenta como lista vacía', async () => {
    const scope = effectScope()
    const { loading, error } = scope.run(() =>
      useLiveQuery(() => Promise.reject(new Error('lectura')), []),
    )!
    await vi.waitFor(() => expect(error.value).not.toBeNull())
    expect(loading.value).toBe(true)
    expect(state.value).toBe('error')
    expect(detail.value).toContain('lectura')
    scope.stop()
  })

  it('una lectura correcta no oculta un error anterior', async () => {
    reportStorageError(new Error('x'))
    await checkStorage()
    expect(state.value).toBe('error')
  })
})
