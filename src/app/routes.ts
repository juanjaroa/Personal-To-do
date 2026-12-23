import type { RouteRecordRaw } from 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    /** La vista incluye su propio campo de captura en escritorio. */
    inlineComposer?: boolean
    /** Sin el botón flotante «Nueva tarea»: la vista no trata de tareas. */
    hideQuickAdd?: boolean
  }
}

export const routes: RouteRecordRaw[] = [
  { path: '/', redirect: { name: 'today' } },
  {
    path: '/hoy',
    name: 'today',
    component: () => import('@/features/today/TodayView.vue'),
    meta: { title: 'Hoy', inlineComposer: true },
  },
  {
    path: '/proyectos',
    name: 'projects',
    component: () => import('@/features/projects/ProjectsView.vue'),
    meta: { title: 'Proyectos' },
  },
  {
    path: '/proyectos/:id',
    name: 'project',
    component: () => import('@/features/projects/ProjectView.vue'),
    props: true,
    meta: { title: 'Proyecto', inlineComposer: true },
  },
  {
    path: '/hechas',
    name: 'done',
    component: () => import('@/features/done/DoneView.vue'),
    meta: { title: 'Hechas' },
  },
  {
    path: '/buscar',
    name: 'search',
    component: () => import('@/features/search/SearchView.vue'),
    meta: { title: 'Buscar' },
  },
  {
    path: '/ajustes',
    name: 'settings',
    component: () => import('@/features/settings/SettingsView.vue'),
    meta: { title: 'Ajustes', hideQuickAdd: true },
  },
  {
    // Bajo /ajustes para que la sección Ajustes siga marcada en la navegación
    path: '/ajustes/papelera',
    name: 'trash',
    component: () => import('@/features/settings/TrashView.vue'),
    meta: { title: 'Papelera', hideQuickAdd: true },
  },
  // Solo en desarrollo: datos de prueba y vista previa del tema. En el build
  // de producción esta rama desaparece, y con ella la vista.
  ...(import.meta.env.DEV
    ? [
        {
          path: '/tema',
          name: 'theme',
          component: () => import('@/features/theme/ThemeView.vue'),
          meta: { title: 'Tema' },
        },
      ]
    : []),

  // Direcciones de versiones anteriores (marcadores y accesos directos)
  { path: '/completed', redirect: { name: 'done' } },
  { path: '/archived', redirect: { name: 'done', query: { ver: 'archivadas' } } },
  { path: '/projects', redirect: { name: 'projects' } },
  { path: '/settings', redirect: { name: 'settings' } },
  { path: '/projects/:id', redirect: (to) => ({ name: 'project', params: { id: to.params.id } }) },
  { path: '/:pathMatch(.*)*', redirect: { name: 'today' } },
]
