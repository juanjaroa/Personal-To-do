/**
 * Papelera: lo eliminado (deletedAt) se puede restaurar durante 30 días; pasado
 * ese plazo se borra definitivamente. La especificación (§8.6) dejaba la
 * retención pendiente; decidido el 23 de diciembre de 2026.
 */
import type { BaseEntity } from './entity'

export const TRASH_RETENTION_DAYS = 30
const DAY_MS = 24 * 60 * 60 * 1000

/** Días que quedan hasta el borrado definitivo (0 si ya venció). */
export function trashDaysLeft(deletedAt: string, now: Date = new Date()): number {
  const left = Date.parse(deletedAt) + TRASH_RETENTION_DAYS * DAY_MS - now.getTime()
  return Math.max(0, Math.ceil(left / DAY_MS))
}

export function isTrashExpired(entity: BaseEntity, now: Date = new Date()): boolean {
  return entity.deletedAt !== null && trashDaysLeft(entity.deletedAt, now) === 0
}
