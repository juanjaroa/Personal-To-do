<script setup lang="ts">
import { useRoute } from 'vue-router'
import AppIcon from '@/shared/components/AppIcon.vue'
import { isSectionActive, navItems } from '../navigation'

const route = useRoute()
</script>

<template>
  <nav class="bottom-nav" aria-label="Navegación principal">
    <ul role="list" class="bar">
      <li v-for="item in navItems" :key="item.name">
        <RouterLink
          :to="{ name: item.name }"
          class="bar-item"
          :data-active="isSectionActive(item, route.path) || undefined"
        >
          <AppIcon :name="item.icon" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.bottom-nav {
  position: fixed;
  inset-inline: 0;
  inset-block-end: 0;
  z-index: var(--z-nav);
  padding-block-end: env(safe-area-inset-bottom);
  background-color: var(--color-menu);
  backdrop-filter: var(--glass-blur);
  border-block-start: 1px solid light-dark(var(--color-border), var(--glass-edge));
}

.bar {
  display: grid;
  /* Una columna por sección, sean 4 o 5 (Tema solo existe en desarrollo) */
  grid-auto-columns: 1fr;
  grid-auto-flow: column;
  block-size: var(--bottom-nav-height);
}

.bar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  inline-size: 100%;
  block-size: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
  text-decoration: none;

  /* Página actual: color + indicador superior + peso, no solo color */
  &:is([aria-current='page'], [data-active]) {
    color: var(--color-accent-text);
    font-weight: var(--font-weight-bold);
    box-shadow: inset 0 3px 0 var(--color-accent);
  }
}

/* Visible solo en móvil */
@media (width >= 48rem) {
  .bottom-nav {
    display: none;
  }
}

@media (forced-colors: active) {
  .bar-item:is([aria-current='page'], [data-active]) {
    outline: 2px solid CanvasText;
    outline-offset: -4px;
  }
}
</style>
