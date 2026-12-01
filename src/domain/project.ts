import { type BaseEntity, createBaseEntity, requireText, touch, ValidationError } from './entity'

export interface Project extends BaseEntity {
  name: string
  description: string
  /** Color identificativo en formato hexadecimal (#rrggbb). */
  color: string | null
}

export interface NewProjectInput {
  name: string
  description?: string
  color?: string | null
}

export type ProjectChanges = Partial<Pick<Project, 'name' | 'description' | 'color'>>

/** Al eliminar un proyecto, el usuario decide qué ocurre con sus tareas. */
export type ProjectDeletionMode = 'delete-tasks' | 'keep-tasks'

const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/i

function validateColor(color: string | null): string | null {
  if (color !== null && !HEX_COLOR_PATTERN.test(color)) {
    throw new ValidationError('color', 'El color no es válido')
  }
  return color?.toLowerCase() ?? null
}

export function createProject(input: NewProjectInput, now: Date = new Date()): Project {
  return {
    ...createBaseEntity(now),
    name: requireText(input.name, 'name', 'El nombre'),
    description: input.description?.trim() ?? '',
    color: validateColor(input.color ?? null),
  }
}

export function updateProject(
  project: Project,
  changes: ProjectChanges,
  now: Date = new Date(),
): Project {
  const normalized: ProjectChanges = { ...changes }
  if (changes.name !== undefined) normalized.name = requireText(changes.name, 'name', 'El nombre')
  if (changes.description !== undefined) normalized.description = changes.description.trim()
  if (changes.color !== undefined) normalized.color = validateColor(changes.color)
  return touch<Project>(project, normalized, now)
}
