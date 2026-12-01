<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '@/shared/components/AppIcon.vue'
import { isSectionActive, navItems } from '../navigation'

const primaryItems = navItems.filter((item) => item.primary)
const secondaryItems = navItems.filter((item) => !item.primary)

const route = useRoute()
const moreMenu = useTemplateRef<HTMLElement>('moreMenu')

/** El botón "Más" se marca activo si la sección actual está dentro del menú. */
const isSecondaryActive = computed(() =>
  secondaryItems.some((item) => isSectionActive(item, route.path)),
)

function closeMoreMenu() {
  moreMenu.value?.hidePopover()
}
</script>

<template>
  <nav class="bottom-nav" aria-label="Navegación principal">
    <ul role="list" class="bar">
      <li v-for="item in primaryItems" :key="item.name">
        <RouterLink
          :to="{ name: item.name }"
          class="bar-item"
          :data-active="isSectionActive(item, route.path) || undefined"
        >
          <AppIcon :name="item.icon" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </li>
      <li>
        <button
          type="button"
          class="bar-item"
          popovertarget="more-menu"
          aria-controls="more-menu"
          :data-active="isSecondaryActive || undefined"
        >
          <AppIcon name="more" />
          <span>Más</span>
        </button>
        <ul id="more-menu" ref="moreMenu" popover="auto" role="list" class="more-menu">
          <li v-for="item in secondaryItems" :key="item.name">
            <RouterLink :to="{ name: item.name }" class="more-link" @click="closeMoreMenu">
              <AppIcon :name="item.icon" />
              <span>{{ item.label }}</span>
            </RouterLink>
          </li>
        </ul>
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
  background-color: var(--color-surface);
  border-block-start: 1px solid var(--color-border);
}

.bar {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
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
    color: var(--color-accent);
    font-weight: var(--font-weight-bold);
    box-shadow: inset 0 3px 0 var(--color-accent);
  }
}

.more-menu {
  position: fixed;
  inset: auto var(--space-3) calc(var(--bottom-nav-height) + env(safe-area-inset-bottom) + var(--space-2))
    auto;
  min-inline-size: 12rem;
  margin: 0;
  padding: var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background-color: var(--color-surface-raised);
  color: var(--color-text);
  box-shadow: var(--shadow-lg);
}

.more-link {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-block-size: var(--tap-target-min);
  padding-inline: var(--space-3);
  border-radius: var(--radius-md);
  color: inherit;
  text-decoration: none;

  &:hover {
    background-color: var(--color-surface-hover);
  }

  &[aria-current='page'] {
    font-weight: var(--font-weight-bold);
    color: var(--color-accent);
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
