import { describe, expect, it } from 'vitest'
import { isValidDateKey, toDateKey } from './dates'
import { createBaseEntity, isDeleted, markDeleted, newId, restore } from './entity'

const T0 = new Date('2026-12-01T10:00:00.000Z')
const T1 = new Date('2026-12-01T11:00:00.000Z')
const T2 = new Date('2026-12-01T12:00:00.000Z')

describe('borrado lógico', () => {
  it('marca y restaura registros incrementando la versión', () => {
    const entity = createBaseEntity(T0)
    const deleted = markDeleted(entity, T1)
    const restored = restore(deleted, T2)

    expect(isDeleted(entity)).toBe(false)
    expect(deleted).toMatchObject({ deletedAt: T1.toISOString(), version: 2 })
    expect(isDeleted(deleted)).toBe(true)
    expect(restored).toMatchObject({ deletedAt: null, version: 3, updatedAt: T2.toISOString() })
  })
})

describe('fechas', () => {
  it('convierte una fecha a clave local YYYY-MM-DD', () => {
    expect(toDateKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })

  it('valida claves de fecha', () => {
    expect(isValidDateKey('2028-02-29')).toBe(true)
    expect(isValidDateKey('2026-02-29')).toBe(false)
    expect(isValidDateKey('2026-1-5')).toBe(false)
  })
})

describe('newId', () => {
  const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

  it('genera un UUID v4', () => {
    expect(newId()).toMatch(UUID_V4)
  })

  it('funciona sin crypto.randomUUID (http desde otro dispositivo de la red)', () => {
    const original = crypto.randomUUID
    Object.defineProperty(crypto, 'randomUUID', { value: undefined, configurable: true })
    try {
      const ids = new Set(Array.from({ length: 50 }, newId))
      expect(ids.size).toBe(50)
      for (const id of ids) expect(id).toMatch(UUID_V4)
    } finally {
      Object.defineProperty(crypto, 'randomUUID', { value: original, configurable: true })
    }
  })
})
