import { describe, expect, it } from 'vitest'
import { addDays, nextMonday } from './dates'

describe('addDays', () => {
  it('cruza meses y años', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })
})

describe('nextMonday', () => {
  it('devuelve siempre un lunes posterior', () => {
    expect(nextMonday('2026-12-15')).toBe('2026-12-21') // martes
    expect(nextMonday('2026-12-20')).toBe('2026-12-21') // domingo
    expect(nextMonday('2026-12-21')).toBe('2026-12-28') // lunes
  })
})
