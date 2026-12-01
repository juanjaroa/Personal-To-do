import type { DateKey } from '@/domain'

const LOCALE = 'es'

const dateTimeFormatter = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium', timeStyle: 'short' })
const dateFormatter = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium' })

/** Fecha y hora local a partir de un ISO 8601 (createdAt, updatedAt…). */
export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso))
}

/** Fecha sin hora a partir de 'YYYY-MM-DD', interpretada en zona local. */
export function formatDateKey(key: DateKey): string {
  const [year, month, day] = key.split('-').map(Number) as [number, number, number]
  return dateFormatter.format(new Date(year, month - 1, day))
}
