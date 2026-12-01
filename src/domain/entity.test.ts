import { describe, expect, it } from 'vitest'
import { isValidDateKey, toDateKey } from './dates'
import { createBaseEntity, isDeleted, markDeleted, restore } from './entity'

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
