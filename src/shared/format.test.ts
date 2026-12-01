import { describe, expect, it } from 'vitest'
import { formatDateKey, formatDateTime } from './format'

describe('formatDateKey', () => {
  it('formatea la fecha en zona local sin desplazarla de día', () => {
    // new Date('2026-12-24') sería UTC y podría mostrar el 23 en zonas al oeste de UTC
    expect(formatDateKey('2026-12-24')).toMatch(/24/)
    expect(formatDateKey('2026-01-01')).toMatch(/2026/)
  })
})

describe('formatDateTime', () => {
  it('incluye fecha y hora', () => {
    const local = new Date(2026, 11, 1, 9, 5)
    expect(formatDateTime(local.toISOString())).toMatch(/9:05|09:05/)
  })
})
