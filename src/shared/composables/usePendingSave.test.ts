import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { usePendingSave } from './usePendingSave'

beforeEach(() => void vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

it('guarda una sola vez aunque se insista mientras el almacenamiento no responde', async () => {
  const { progress, run } = usePendingSave()
  let finish!: () => void
  const save = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)))

  const first = run(save)
  vi.advanceTimersByTime(500)
  expect(progress.value).toBe('saving')
  vi.advanceTimersByTime(3000)
  expect(progress.value).toBe('slow')
  await run(save)
  expect(save).toHaveBeenCalledTimes(1)

  finish()
  await first
  expect(progress.value).toBe('idle')
  void run(save)
  expect(save).toHaveBeenCalledTimes(2)
})

it('se libera si el guardado falla', async () => {
  const { progress, run } = usePendingSave()
  await expect(run(() => Promise.reject(new Error('x')))).rejects.toThrow('x')
  expect(progress.value).toBe('idle')
})
