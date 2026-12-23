<script setup lang="ts">
import AppIcon from './AppIcon.vue'
import { type ToastAction, useToast } from '../composables/useToast'

const { toasts, dismiss, pause, resume } = useToast()

function runAction(id: number, action: ToastAction) {
  // El botón desaparece: el foco vuelve al contenido en lugar de perderse.
  document.getElementById('main')?.focus({ preventScroll: true })
  dismiss(id)
  action.run()
}
</script>

<template>
  <!-- La región existe siempre para que los lectores de pantalla anuncien los cambios -->
  <div class="toast-host" role="status" aria-label="Avisos">
    <div
      v-for="toast in toasts"
      :key="toast.id"
      class="toast"
      :data-tone="toast.tone"
      @pointerenter="pause(toast.id)"
      @pointerleave="resume(toast.id)"
      @focusin="pause(toast.id)"
      @focusout="resume(toast.id)"
    >
      <span class="message">{{ toast.message }}</span>
      <button
        v-if="toast.action"
        type="button"
        class="action"
        @click="runAction(toast.id, toast.action)"
      >
        {{ toast.action.label }}
      </button>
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
  /* En móvil queda por encima del botón «+» */
  inset-block-end: calc(var(--bottom-nav-height) + env(safe-area-inset-bottom) + 5.25rem);
  z-index: var(--z-toast);
  display: grid;
  justify-items: center;
  pointer-events: none;
}

@media (width >= 48rem) {
  .toast-host {
    inset-inline-start: calc(var(--sidebar-width) + var(--space-4));
    inset-block-end: var(--space-5);
  }
}

.toast {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  max-inline-size: min(30rem, 100%);
  padding: var(--space-1) var(--space-1) var(--space-1) var(--space-4);
  border-radius: var(--radius-lg);
  background-color: var(--color-text);
  color: var(--color-bg);
  box-shadow: var(--shadow-lg);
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

.message {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  margin-inline-end: var(--space-2);
  overflow-wrap: anywhere;
}

.action,
.dismiss {
  min-block-size: 2.5rem;
  border: 0;
  border-radius: var(--radius-control);
  background: transparent;
  color: inherit;

  &:hover {
    background-color: color-mix(in oklch, currentColor 15%, transparent);
  }

  &:focus-visible {
    outline-color: color-mix(in oklch, currentColor 30%, transparent);
    outline-offset: -1px;
  }
}

.action {
  padding-inline: var(--space-3);
  font-weight: var(--font-weight-bold);
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

.dismiss {
  display: grid;
  place-items: center;
  inline-size: 2.5rem;
  padding: 0;
}
</style>
