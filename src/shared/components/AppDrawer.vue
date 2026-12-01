<script setup lang="ts">
/**
 * Drawer adaptable basado en <dialog> modal nativo:
 * panel lateral derecho en escritorio y panel inferior en móvil.
 *
 * El componente no se cierra por sí mismo: ante Esc, gesto "atrás" o el
 * botón de cierre emite `request-close` y el padre decide (p. ej. avisar
 * de cambios sin guardar). Si el navegador fuerza el cierre, emite `closed`.
 */
import { onMounted, useId, useTemplateRef, watch } from 'vue'
import AppIcon from './AppIcon.vue'

const props = defineProps<{ open: boolean; title: string }>()
const emit = defineEmits<{ 'request-close': []; closed: [] }>()

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const titleId = useId()

function sync(open: boolean) {
  const el = dialog.value
  if (!el) return
  if (open && !el.open) el.showModal()
  else if (!open && el.open) el.close()
}

watch(() => props.open, sync)
onMounted(() => sync(props.open))

function onCancel(event: Event) {
  event.preventDefault()
  emit('request-close')
}

function onClose() {
  if (props.open) emit('closed')
}
</script>

<template>
  <dialog
    ref="dialog"
    class="drawer"
    :aria-labelledby="titleId"
    @cancel="onCancel"
    @close="onClose"
  >
    <header class="drawer-header">
      <h1 :id="titleId" class="drawer-title">{{ title }}</h1>
      <button type="button" class="close-button" @click="emit('request-close')">
        <AppIcon name="close" />
        <span class="visually-hidden">Cerrar</span>
      </button>
    </header>
    <div class="drawer-body">
      <slot />
    </div>
  </dialog>
</template>

<style scoped>
.drawer {
  /* Móvil: panel inferior */
  position: fixed;
  inset: auto 0 0;
  inline-size: 100%;
  max-inline-size: none;
  max-block-size: 85dvb;
  margin: 0;
  padding: 0 0 env(safe-area-inset-bottom);
  border: 0;
  border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  background-color: var(--color-surface-raised);
  color: var(--color-text);
  box-shadow: var(--shadow-lg);
  overscroll-behavior: contain;

  transition-property: translate, opacity, display, overlay;
  transition-duration: var(--duration-normal);
  transition-timing-function: var(--ease-out);
  transition-behavior: allow-discrete;
  opacity: 0;

  @media (prefers-reduced-motion: no-preference) {
    translate: 0 100%;
  }

  &[open] {
    display: flex;
    flex-direction: column;
    opacity: 1;
    translate: 0 0;

    @starting-style {
      opacity: 0;
    }

    @media (prefers-reduced-motion: no-preference) {
      @starting-style {
        translate: 0 100%;
      }
    }
  }

  &::backdrop {
    overflow: hidden;
    overscroll-behavior: contain;
    background-color: transparent;
    transition-property: background-color, display, overlay;
    transition-duration: var(--duration-normal);
    transition-behavior: allow-discrete;
  }

  &[open]::backdrop {
    background-color: oklch(0% 0 0 / 0.4);

    @starting-style {
      background-color: transparent;
    }
  }
}

/* Escritorio y tablet: panel lateral derecho */
@media (width >= 48rem) {
  .drawer {
    inset: 0 0 0 auto;
    inline-size: min(var(--drawer-width), 100%);
    block-size: 100dvb;
    max-block-size: none;
    border-radius: 0;

    @media (prefers-reduced-motion: no-preference) {
      translate: 100% 0;

      &[open] {
        translate: 0 0;

        @starting-style {
          translate: 100% 0;
        }
      }
    }
  }
}

.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-4) var(--space-2);
}

.drawer-title {
  font-size: var(--font-size-lg);
}

.close-button {
  display: grid;
  place-items: center;
  inline-size: var(--tap-target-min);
  block-size: var(--tap-target-min);
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: transparent;
  color: var(--color-text-muted);

  &:hover {
    background-color: var(--color-surface-hover);
    color: var(--color-text);
  }
}

.drawer-body {
  overflow-y: auto;
  padding: var(--space-2) var(--space-4) var(--space-5);
}
</style>
