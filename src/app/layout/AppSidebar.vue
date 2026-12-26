<script setup lang="ts">
import { useRoute } from 'vue-router'
import AppIcon from '@/shared/components/AppIcon.vue'
import { isSectionActive, navItems } from '../navigation'

const route = useRoute()
</script>

<template>
  <aside class="sidebar">
    <p class="brand">
      <img src="/favicon.svg" alt="" width="28" height="28" />
      Vinnie
    </p>
    <nav aria-label="Navegación principal">
      <ul role="list" class="nav-list">
        <li v-for="item in navItems" :key="item.name">
          <RouterLink
            :to="{ name: item.name }"
            class="nav-link"
            :data-active="isSectionActive(item, route.path) || undefined"
          >
            <AppIcon :name="item.icon" />
            <span>{{ item.label }}</span>
          </RouterLink>
        </li>
      </ul>
    </nav>
  </aside>
</template>

<style scoped>
.sidebar {
  display: none;
  position: sticky;
  inset-block-start: 0;
  flex-direction: column;
  gap: var(--space-5);
  block-size: 100dvb;
  padding: var(--space-5) var(--space-3);
  background-color: var(--color-surface);
  border-inline-end: 1px solid light-dark(var(--color-border), var(--glass-edge));
}

.brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding-inline: var(--space-3);
  color: var(--color-heading);
  font-weight: var(--font-weight-bold);
  font-size: var(--font-size-lg);
}

.nav-list {
  display: grid;
  gap: var(--space-1);
}

.nav-link {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-block-size: var(--control-height);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  color: var(--color-text-muted);
  text-decoration: none;
  transition: background-color var(--duration-fast) var(--ease-out);

  &:hover {
    background-color: var(--color-surface-hover);
    color: var(--color-text);
  }

  /* Página actual: fondo + peso, no solo color */
  &:is([aria-current='page'], [data-active]) {
    background-color: var(--color-surface-hover);
    color: var(--color-text);
    font-weight: var(--font-weight-medium);
  }
}

/* Visible solo en escritorio y tablet */
@media (width >= 48rem) {
  .sidebar {
    display: flex;
  }
}

@media (forced-colors: active) {
  .nav-link:is([aria-current='page'], [data-active]) {
    outline: 2px solid CanvasText;
  }
}
</style>
