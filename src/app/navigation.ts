import type { IconName } from '@/shared/components/AppIcon.vue'

export interface NavItem {
  name: string
  path: string
  label: string
  icon: IconName
}

/** Una sección está activa en su ruta y en sus subrutas (p. ej. /proyectos/:id). */
export function isSectionActive(item: NavItem, path: string): boolean {
  return path === item.path || path.startsWith(`${item.path}/`)
}

export const navItems: NavItem[] = [
  { name: 'today', path: '/hoy', label: 'Hoy', icon: 'today' },
  { name: 'projects', path: '/proyectos', label: 'Proyectos', icon: 'projects' },
  { name: 'done', path: '/hechas', label: 'Hechas', icon: 'done' },
  { name: 'search', path: '/buscar', label: 'Buscar', icon: 'search' },
  { name: 'settings', path: '/ajustes', label: 'Ajustes', icon: 'settings' },
  // Solo en desarrollo (ver routes.ts)
  ...(import.meta.env.DEV
    ? [{ name: 'theme', path: '/tema', label: 'Tema', icon: 'palette' as const }]
    : []),
]
