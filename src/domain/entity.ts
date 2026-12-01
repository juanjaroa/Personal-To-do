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

export function newId(): string {
  return crypto.randomUUID()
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
