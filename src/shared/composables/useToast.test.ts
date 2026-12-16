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

  it('con una acción dura más y no se retira mientras está en uso', () => {
    const { show, pause, resume, toasts } = useToast()
    const id = show('Hecha', 'info', { label: 'Deshacer', run: () => {} })
    vi.advanceTimersByTime(5000)
    expect(toasts.value).toHaveLength(1)

    pause(id)
    vi.advanceTimersByTime(60_000)
    expect(toasts.value).toHaveLength(1)

    resume(id)
    vi.advanceTimersByTime(8000)
    expect(toasts.value).toHaveLength(0)
  })

  it('un aviso nuevo sustituye al anterior', () => {
    const { show, toasts } = useToast()
    show('primero')
    show('segundo')
    expect(toasts.value.map((t) => t.message)).toEqual(['segundo'])
  })
})
