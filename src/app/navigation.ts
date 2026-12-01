import type { IconName } from '@/shared/components/AppIcon.vue'

export interface NavItem {
  name: string
  label: string
  icon: IconName
  /** Aparece en la barra inferior móvil; el resto va al menú adicional. */
  primary: boolean
}

/** Una sección está activa en su ruta y en sus subrutas (p. ej. /projects/:id). */
export function isSectionActive(item: NavItem, path: string): boolean {
  return path === `/${item.name}` || path.startsWith(`/${item.name}/`)
}

/** Secciones principales, en el orden de la especificación (6.8). */
export const navItems: NavItem[] = [
  { name: 'overview', label: 'Overview', icon: 'overview', primary: true },
  { name: 'inbox', label: 'Inbox', icon: 'inbox', primary: true },
  { name: 'projects', label: 'Projects', icon: 'projects', primary: true },
  { name: 'completed', label: 'Completed', icon: 'completed', primary: true },
  { name: 'archived', label: 'Archived', icon: 'archived', primary: false },
  { name: 'settings', label: 'Settings', icon: 'settings', primary: false },
]
