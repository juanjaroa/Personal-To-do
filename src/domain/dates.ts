/**
 * Las fechas sin hora (Due date) se representan como 'YYYY-MM-DD'
 * en la zona horaria local del usuario.
 */
export type DateKey = string

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export function toDateKey(date: Date): DateKey {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isValidDateKey(value: string): boolean {
  if (!DATE_KEY_PATTERN.test(value)) return false
  const [year, month, day] = value.split('-').map(Number) as [number, number, number]
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

/** Convierte la clave en una fecha a medianoche local. */
export function fromDateKey(key: DateKey): Date {
  const [year, month, day] = key.split('-').map(Number) as [number, number, number]
  return new Date(year, month - 1, day)
}

export function addDays(key: DateKey, days: number): DateKey {
  const date = fromDateKey(key)
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

/** Lunes siguiente a la fecha indicada (nunca la propia fecha). */
export function nextMonday(key: DateKey): DateKey {
  const weekday = fromDateKey(key).getDay()
  return addDays(key, (8 - weekday) % 7 || 7)
}
