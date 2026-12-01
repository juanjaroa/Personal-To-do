import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useToast } from './useToast'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('useToast', () => {
  it('muestra un mensaje y lo retira automáticamente', () => {
    const { show, toasts } = useToast()
    show('Tarea completada')
    expect(toasts.value.map((t) => t.message)).toEqual(['Tarea completada'])

    vi.advanceTimersByTime(4000)
    expect(toasts.value).toHaveLength(0)
  })

  it('permite cerrar un mensaje manualmente', () => {
    const { show, dismiss, toasts } = useToast()
    const id = show('Error', 'error')
    dismiss(id)
    expect(toasts.value).toHaveLength(0)
  })
})
