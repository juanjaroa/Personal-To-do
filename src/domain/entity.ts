/**
 * Campos comunes a todas las entidades sincronizables.
 * Las fechas se guardan como ISO 8601 (UTC) para ser serializables
 * tanto en IndexedDB como en PostgreSQL.
 */
export interface BaseEntity {
  id: string
  createdAt: string
  updatedAt: string
  /** Borrado lógico: null si el registro está activo. */
  deletedAt: string | null
  /** Se incrementa en cada modificación; base del control de conflictos. */
  version: number
}

export class ValidationError extends Error {
  constructor(
    readonly field: string,
    message: string,
  ) {
    super(message)
    this.name = 'ValidationError'
  }
}

/**
 * UUID v4. `crypto.randomUUID` solo existe en contextos seguros (HTTPS o
 * localhost); al abrir el servidor de desarrollo desde otro dispositivo de la
 * red (http://192.168…) se genera con `getRandomValues`, que sí está disponible.
 */
export function newId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6]! & 0x0f) | 0x40 // versión 4
  bytes[8] = (bytes[8]! & 0x3f) | 0x80 // variante RFC 4122
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function createBaseEntity(now: Date): BaseEntity {
  const timestamp = now.toISOString()
  return { id: newId(), createdAt: timestamp, updatedAt: timestamp, deletedAt: null, version: 1 }
}

/** Devuelve una copia con los cambios aplicados, updatedAt y version actualizados. */
export function touch<T extends BaseEntity>(entity: T, changes: Partial<T>, now: Date): T {
  return { ...entity, ...changes, updatedAt: now.toISOString(), version: entity.version + 1 }
}

export function markDeleted<T extends BaseEntity>(entity: T, now: Date): T {
  return touch(entity, { deletedAt: now.toISOString() } as Partial<T>, now)
}

export function restore<T extends BaseEntity>(entity: T, now: Date): T {
  return touch(entity, { deletedAt: null } as Partial<T>, now)
}

export function isDeleted(entity: BaseEntity): boolean {
  return entity.deletedAt !== null
}

/** Normaliza un texto obligatorio: recorta espacios y exige contenido. */
export function requireText(value: string, field: string, label: string): string {
  const trimmed = value.trim()
  if (!trimmed) throw new ValidationError(field, `${label} es obligatorio`)
  return trimmed
}
