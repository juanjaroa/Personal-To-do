<script setup lang="ts">
import AppIcon from './AppIcon.vue'
import { useToast } from '../composables/useToast'

const { toasts, dismiss } = useToast()
</script>

<template>
  <!-- La región existe siempre para que los lectores de pantalla anuncien los cambios -->
  <div class="toast-host" role="status">
    <div v-for="toast in toasts" :key="toast.id" class="toast" :data-tone="toast.tone">
      <span>{{ toast.message }}</span>
      <button type="button" class="dismiss" @click="dismiss(toast.id)">
        <AppIcon name="close" />
        <span class="visually-hidden">Cerrar aviso</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.toast-host {
  position: fixed;
  inset-inline: var(--space-4);
  inset-block-end: calc(var(--bottom-nav-height) + env(safe-area-inset-bottom) + 5rem);
  z-index: var(--z-toast);
  display: grid;
  justify-items: center;
  gap: var(--space-2);
  pointer-events: none;
}

@media (width >= 48rem) {
  .toast-host {
    inset-inline: auto var(--space-5);
    inset-block-end: calc(var(--space-5) + 4.5rem);
    justify-items: end;
  }
}

.toast {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  max-inline-size: 28rem;
  padding: var(--space-2) var(--space-2) var(--space-2) var(--space-4);
  border-radius: var(--radius-md);
  background-color: var(--color-text);
  color: var(--color-bg);
  box-shadow: var(--shadow-md);
  font-size: var(--font-size-sm);
  pointer-events: auto;

  &[data-tone='error'] {
    background-color: var(--color-danger);
    color: var(--color-on-accent);
  }

  @media (prefers-reduced-motion: no-preference) {
    transition: translate var(--duration-normal) var(--ease-out);

    @starting-style {
      translate: 0 0.5rem;
    }
  }
}

.dismiss {
  display: grid;
  place-items: center;
  inline-size: 2rem;
  block-size: 2rem;
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: transparent;
  color: inherit;
}
</style>
