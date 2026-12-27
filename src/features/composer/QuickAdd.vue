<script setup lang="ts">
/** Botón «+» y panel para añadir tareas desde cualquier sección. */
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppDrawer from '@/shared/components/AppDrawer.vue'
import AppIcon from '@/shared/components/AppIcon.vue'
import ComposerTitle from './ComposerTitle.vue'
import TaskComposer from './TaskComposer.vue'

const route = useRoute()
const open = ref(false)

const defaultProjectId = computed(() =>
  route.name === 'project' ? String(route.params.id) : undefined,
)

watch(
  () => route.fullPath,
  () => (open.value = false),
)
</script>

<template>
  <button
    v-if="!route.meta.hideQuickAdd"
    type="button"
    class="fab"
    :class="{ 'mobile-only': route.meta.inlineComposer }"
    @click="open = true"
  >
    <AppIcon name="plus" />
    <span class="fab-label">Nueva tarea</span>
  </button>

  <AppDrawer :open="open" title="Nueva tarea" @request-close="open = false" @closed="open = false">
    <template #title><ComposerTitle :default-project-id="defaultProjectId" /></template>
    <TaskComposer expanded :default-project-id="defaultProjectId" />
  </AppDrawer>
</template>

<style scoped>
.fab {
  position: fixed;
  inset-inline-end: var(--space-4);
  inset-block-end: calc(var(--bottom-nav-height) + env(safe-area-inset-bottom) + var(--space-4));
  z-index: var(--z-fab);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-block-size: 3.5rem;
  min-inline-size: 3.5rem;
  padding: 0;
  border: 1px solid var(--button-primary-border);
  border-radius: var(--radius-full);
  /* Cristal teñido sobre la capa de los menús: se lee encima de las tareas */
  background:
    linear-gradient(var(--button-primary-bg), var(--button-primary-bg)),
    var(--color-menu);
  backdrop-filter: var(--glass-blur);
  color: var(--button-primary-fg);
  font-weight: var(--font-weight-medium);
  box-shadow: var(--shadow-md);

  &:hover {
    box-shadow: var(--shadow-lg);
  }
}

.fab-label {
  /* En móvil solo icono; el texto sigue disponible para lectores de pantalla */
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (width >= 48rem) {
  .fab {
    inset-block-end: var(--space-5);
    inset-inline-end: var(--space-5);
    padding-inline: var(--space-5);

    /* La pantalla ya tiene su propio campo de captura */
    &.mobile-only {
      display: none;
    }
  }

  .fab-label {
    position: static;
    inline-size: auto;
    block-size: auto;
    clip-path: none;
  }
}
</style>
