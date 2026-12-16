import { describe, expect, it } from 'vitest'
import { formatDateKey, formatDateTime, formatRelativeDay } from './format'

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

describe('formatRelativeDay', () => {
  const today = '2026-12-15' // martes

  it('usa palabras para los días contiguos', () => {
    expect(formatRelativeDay('2026-12-14', today)).toBe('ayer')
    expect(formatRelativeDay('2026-12-15', today)).toBe('hoy')
    expect(formatRelativeDay('2026-12-16', today)).toBe('mañana')
  })

  it('usa el día de la semana solo en los próximos seis días', () => {
    expect(formatRelativeDay('2026-12-17', today)).toBe('jue 17')
    expect(formatRelativeDay('2026-12-22', today)).toMatch(/^22 dic/)
    expect(formatRelativeDay('2026-12-10', today)).toMatch(/^10 dic/)
  })

  it('incluye el año si es otro', () => {
    expect(formatRelativeDay('2027-02-03', today)).toMatch(/2027/)
  })
})
