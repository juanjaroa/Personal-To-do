<script setup lang="ts">
import { computed, nextTick, onMounted, useTemplateRef, watch } from 'vue'
import { useRoute } from 'vue-router'
import { trashRepository } from '@/data'
import QuickAdd from '@/features/composer/QuickAdd.vue'
import FluidBackground from '@/features/theme/FluidBackground.vue'
import { useAppearance } from '@/features/theme/useAppearance'
import TaskDetail from '@/features/task-detail/TaskDetail.vue'
import ToastHost from '@/shared/components/ToastHost.vue'
import AppBottomNav from './layout/AppBottomNav.vue'
import AppSidebar from './layout/AppSidebar.vue'
import StorageAlert from './StorageAlert.vue'
import UpdatePrompt from './UpdatePrompt.vue'

const route = useRoute()
const { isDark } = useAppearance()
const scheme = computed(() => (isDark.value ? 'dark' : 'light'))
const main = useTemplateRef<HTMLElement>('main')

// Al cambiar de sección, mueve el foco al contenido para lectores de pantalla y teclado.
watch(
  () => route.name,
  async (_to, from) => {
    if (from === undefined) return
    await nextTick()
    main.value?.focus({ preventScroll: true })
  },
)

// Borra lo que lleva más de 30 días en la papelera, sin avisar.
onMounted(() => {
  trashRepository.purgeExpired().catch(() => {})
})
</script>

<template>
  <FluidBackground :key="scheme" :scheme="scheme" />
  <a class="skip-link" href="#main">Saltar al contenido</a>
  <div class="app-layout">
    <AppSidebar />
    <main id="main" ref="main" tabindex="-1" class="app-main">
      <StorageAlert />
      <RouterView />
    </main>
    <AppBottomNav />
  </div>
  <QuickAdd />
  <TaskDetail />
  <ToastHost />
  <UpdatePrompt />
</template>

<style scoped>
.app-layout {
  min-block-size: 100dvb;
}

.app-main {
  outline: none;
  padding-block-end: calc(var(--bottom-nav-height) + env(safe-area-inset-bottom));
}

/* Escritorio y tablet: menú lateral */
@media (width >= 48rem) {
  .app-layout {
    display: grid;
    grid-template-columns: var(--sidebar-width) 1fr;
  }

  .app-main {
    padding-block-end: 0;
  }
}

.skip-link {
  position: absolute;
  inset-block-start: var(--space-2);
  inset-inline-start: var(--space-2);
  z-index: var(--z-toast);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  background-color: var(--color-accent);
  color: var(--color-on-accent);
  translate: 0 -200%;

  &:focus-visible {
    translate: 0;
  }
}
</style>
