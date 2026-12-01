export class EntityNotFoundError extends Error {
  constructor(entity: string, id: string) {
    super(`${entity} ${id} no encontrado`)
    this.name = 'EntityNotFoundError'
  }
}
