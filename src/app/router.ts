import { createRouter, createWebHistory } from 'vue-router'
import { navItems } from './navigation'

const titles: Record<string, string> = {
  ...Object.fromEntries(navItems.map((item) => [item.name, item.label])),
  project: 'Proyecto',
}

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: { name: 'overview' } },
    {
      path: '/overview',
      name: 'overview',
      component: () => import('@/features/overview/OverviewView.vue'),
    },
    { path: '/inbox', name: 'inbox', component: () => import('@/features/inbox/InboxView.vue') },
    {
      path: '/projects',
      name: 'projects',
      component: () => import('@/features/projects/ProjectsView.vue'),
    },
    {
      path: '/projects/:id',
      name: 'project',
      component: () => import('@/features/projects/ProjectView.vue'),
      props: true,
    },
    {
      path: '/completed',
      name: 'completed',
      component: () => import('@/features/completed/CompletedView.vue'),
    },
    {
      path: '/archived',
      name: 'archived',
      component: () => import('@/features/archived/ArchivedView.vue'),
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('@/features/settings/SettingsView.vue'),
    },
    { path: '/:pathMatch(.*)*', redirect: { name: 'overview' } },
  ],
})

router.afterEach((to) => {
  const section = titles[to.name as string]
  document.title = section ? `${section} · Personal To-do` : 'Personal To-do'
})
