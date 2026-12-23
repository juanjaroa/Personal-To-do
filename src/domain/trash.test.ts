import { describe, expect, it } from 'vitest'
import { isTrashExpired, trashDaysLeft } from './trash'

const now = new Date('2026-12-23T12:00:00Z')

describe('papelera', () => {
  it('cuenta los días que quedan hasta el borrado definitivo', () => {
    expect(trashDaysLeft('2026-12-23T12:00:00Z', now)).toBe(30)
    expect(trashDaysLeft('2026-12-01T12:00:00Z', now)).toBe(8)
    expect(trashDaysLeft('2026-11-01T12:00:00Z', now)).toBe(0)
  })

  it('vence a los 30 días y nunca si no está eliminado', () => {
    const base = { id: 'a', createdAt: '', updatedAt: '', version: 1 }
    expect(isTrashExpired({ ...base, deletedAt: '2026-11-23T11:59:00Z' }, now)).toBe(true)
    expect(isTrashExpired({ ...base, deletedAt: '2026-11-24T12:00:00Z' }, now)).toBe(false)
    expect(isTrashExpired({ ...base, deletedAt: null }, now)).toBe(false)
  })
})
