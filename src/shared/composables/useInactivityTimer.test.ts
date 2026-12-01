import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'
import { useInactivityTimer } from './useInactivityTimer'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('useInactivityTimer', () => {
  it('ejecuta el callback tras el tiempo de inactividad', () => {
    const onTimeout = vi.fn()
    const { reset } = useInactivityTimer(15_000, onTimeout)

    reset()
    vi.advanceTimersByTime(14_999)
    expect(onTimeout).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(onTimeout).toHaveBeenCalledOnce()
  })

  it('la actividad reinicia el temporizador', () => {
    const onTimeout = vi.fn()
    const { reset } = useInactivityTimer(15_000, onTimeout)

    reset()
    vi.advanceTimersByTime(10_000)
    reset()
    vi.advanceTimersByTime(10_000)
    expect(onTimeout).not.toHaveBeenCalled()
    vi.advanceTimersByTime(5_000)
    expect(onTimeout).toHaveBeenCalledOnce()
  })

  it('stop cancela el temporizador', () => {
    const onTimeout = vi.fn()
    const { reset, stop } = useInactivityTimer(15_000, onTimeout)

    reset()
    stop()
    vi.advanceTimersByTime(20_000)
    expect(onTimeout).not.toHaveBeenCalled()
  })

  it('se detiene al destruir el scope', () => {
    const onTimeout = vi.fn()
    const scope = effectScope()
    scope.run(() => useInactivityTimer(15_000, onTimeout).reset())

    scope.stop()
    vi.advanceTimersByTime(20_000)
    expect(onTimeout).not.toHaveBeenCalled()
  })
})
