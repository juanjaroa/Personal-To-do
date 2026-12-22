import { type BaseEntity, createBaseEntity, requireText, touch, ValidationError } from './entity'

/** Iconos disponibles para un proyecto; cada clave tiene su dibujo en la interfaz. */
export const PROJECT_ICONS = [
  'carpeta',
  'dinero',
  'libro',
  'estudios',
  'lapiz',
  'diseno',
  'codigo',
  'terminal',
  'musica',
  'ocio',
  'manualidades',
  'arte',
  'salud',
  'medicina',
  'bienestar',
  'trabajo',
  'estadisticas',
  'ejercicio',
  'gimnasio',
  'notas',
  'legal',
  'mundo',
  'viajes',
  'idiomas',
  'herramientas',
  'mascotas',
  'ciencia',
  'mente',
  'amor',
  'plantas',
] as const
export type ProjectIcon = (typeof PROJECT_ICONS)[number]

/** Icono que se muestra cuando el proyecto no tiene uno elegido. */
export const DEFAULT_PROJECT_ICON: ProjectIcon = 'carpeta'

export interface Project extends BaseEntity {
  name: string
  description: string
  /** Color identificativo en formato hexadecimal (#rrggbb). */
  color: string | null
  /** Icono elegido; null muestra DEFAULT_PROJECT_ICON. Los proyectos anteriores no lo tienen. */
  icon: ProjectIcon | null
}

export interface NewProjectInput {
  name: string
  description?: string
  color?: string | null
  icon?: ProjectIcon | null
}

export type ProjectChanges = Partial<Pick<Project, 'name' | 'description' | 'color' | 'icon'>>

/** Al eliminar un proyecto, el usuario decide qué ocurre con sus tareas. */
export type ProjectDeletionMode = 'delete-tasks' | 'keep-tasks'

const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/i

function validateColor(color: string | null): string | null {
  if (color !== null && !HEX_COLOR_PATTERN.test(color)) {
    throw new ValidationError('color', 'El color no es válido')
  }
  return color?.toLowerCase() ?? null
}

function validateIcon(icon: string | null): ProjectIcon | null {
  if (icon !== null && !(PROJECT_ICONS as readonly string[]).includes(icon)) {
    throw new ValidationError('icon', 'El icono no es válido')
  }
  return icon as ProjectIcon | null
}

/** Completa un proyecto guardado antes de que existiera el icono. */
export function normalizeProject(project: Project): Project {
  return project.icon === undefined ? { ...project, icon: null } : project
}

export function createProject(input: NewProjectInput, now: Date = new Date()): Project {
  return {
    ...createBaseEntity(now),
    name: requireText(input.name, 'name', 'El nombre'),
    description: input.description?.trim() ?? '',
    color: validateColor(input.color ?? null),
    icon: validateIcon(input.icon ?? null),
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
  if (changes.icon !== undefined) normalized.icon = validateIcon(changes.icon)
  return touch<Project>(project, normalized, now)
}
