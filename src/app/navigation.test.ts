import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter, type RouteRecordRaw } from 'vue-router'
import { isSectionActive, navItems } from './navigation'
import { routes } from './routes'

const projects = navItems.find((item) => item.name === 'projects')!

describe('isSectionActive', () => {
  it('marca la sección en su ruta y en sus subrutas', () => {
    expect(isSectionActive(projects, '/proyectos')).toBe(true)
    expect(isSectionActive(projects, '/proyectos/abc')).toBe(true)
  })

  it('Ajustes está en la navegación y solo se activa en /ajustes', () => {
    const settings = navItems.find((item) => item.name === 'settings')!
    expect(settings).toMatchObject({ path: '/ajustes', label: 'Ajustes' })
    expect(isSectionActive(settings, '/ajustes')).toBe(true)
    expect(isSectionActive(settings, '/hoy')).toBe(false)
  })

  it('Ajustes no muestra el botón Nueva tarea; Hoy sí', () => {
    const meta = (name: string) => routes.find((r) => r.name === name)?.meta
    expect(meta('settings')?.hideQuickAdd).toBe(true)
    expect(meta('today')?.hideQuickAdd).toBeUndefined()
  })

  it('no confunde secciones con prefijos parecidos', () => {
    expect(isSectionActive(projects, '/proyectosx')).toBe(false)
    expect(isSectionActive(projects, '/hoy')).toBe(false)
  })
})

describe('rutas', () => {
  // Sin cargar las vistas: solo interesa el destino.
  const stubbed = routes.map((r) => (r.component ? { ...r, component: {} } : r)) as RouteRecordRaw[]

  it.each([
    ['/', '/hoy'],
    ['/overview', '/hoy'],
    ['/inbox', '/hoy'],
    ['/settings', '/ajustes'],
    ['/ajustes', '/ajustes'],
    ['/completed', '/hechas'],
    ['/archived', '/hechas?ver=archivadas'],
    ['/projects', '/proyectos'],
    ['/projects/abc', '/proyectos/abc'],
    ['/buscar?q=hola', '/buscar?q=hola'],
    ['/tema', '/tema'],
  ])('%s lleva a %s', async (from, to) => {
    const router = createRouter({ history: createMemoryHistory(), routes: stubbed })
    await router.push(from)
    expect(router.currentRoute.value.fullPath).toBe(to)
  })

  it('cada sección de la navegación apunta a su ruta', () => {
    for (const item of navItems) {
      expect(routes.find((r) => r.name === item.name)?.path).toBe(item.path)
    }
  })
})
