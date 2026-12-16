import { addDays, type DateKey, fromDateKey } from '@/domain'

const LOCALE = 'es'

const dateTimeFormatter = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium', timeStyle: 'short' })
const dateFormatter = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium' })
const longDayFormatter = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})
const weekdayFormatter = new Intl.DateTimeFormat(LOCALE, { weekday: 'short' })
const dayMonthFormatter = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short' })

/** Fecha y hora local a partir de un ISO 8601 (createdAt, updatedAt…). */
export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso))
}

/** Fecha sin hora a partir de 'YYYY-MM-DD', interpretada en zona local. */
export function formatDateKey(key: DateKey): string {
  return dateFormatter.format(fromDateKey(key))
}

/** Día completo, sin año: «martes, 15 de diciembre». */
export function formatLongDay(key: DateKey): string {
  return longDayFormatter.format(fromDateKey(key))
}

/** Fecha breve respecto a hoy: «ayer», «hoy», «mañana», «jue 17», «3 feb» o con año. */
export function formatRelativeDay(key: DateKey, today: DateKey): string {
  if (key === today) return 'hoy'
  if (key === addDays(today, 1)) return 'mañana'
  if (key === addDays(today, -1)) return 'ayer'
  const date = fromDateKey(key)
  if (key > today && key < addDays(today, 7)) {
    return `${weekdayFormatter.format(date)} ${date.getDate()}`
  }
  return key.slice(0, 4) === today.slice(0, 4) ? dayMonthFormatter.format(date) : formatDateKey(key)
}

/** Inicial en mayúscula, para encabezados. */
export function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase(LOCALE) + text.slice(1)
}
