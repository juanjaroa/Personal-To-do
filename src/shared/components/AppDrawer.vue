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

const props = defineProps<{
  open: boolean
  title: string
  /** En móvil ocupa todo el alto, para formularios que no caben en un panel bajo. */
  tall?: boolean
}>()
const emit = defineEmits<{ 'request-close': []; closed: [] }>()

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const titleId = useId()

function sync(open: boolean) {
  const el = dialog.value
  if (!el) return
  if (open && !el.open) {
    el.showModal()
    /*
     * Sin un campo con autofocus, el navegador enfocaría el botón de cerrar y
     * mostraría su aro de foco nada más abrir. Se enfoca el propio panel: el
     * lector de pantalla anuncia el título y Tab lleva al primer control.
     */
    if (!el.querySelector('[autofocus]')) el.focus()
  } else if (!open && el.open) el.close()
}

// Después de renderizar: el contenido (y su campo con autofocus) ya existe al abrir.
watch(() => props.open, sync, { flush: 'post' })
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
    :class="{ tall }"
    tabindex="-1"
    :aria-labelledby="titleId"
    @cancel="onCancel"
    @close="onClose"
  >
    <header class="drawer-header">
      <h1 :id="titleId" class="drawer-title"><slot name="title">{{ title }}</slot></h1>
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
  /*
   * Desplaza el drawer entero (con la cabecera fija) y no solo el cuerpo: así
   * la barra de desplazamiento, donde ocupa espacio, no estrecha el cuerpo
   * respecto a la cabecera y ambos comparten el mismo borde derecho.
   */
  overflow-y: auto;
  margin: 0;
  padding: 0 0 env(safe-area-inset-bottom);
  border: 0;
  /* Contorno del cristal, solo en el lado que da a la página */
  border-block-start: 1px solid var(--glass-edge);
  background-color: var(--color-surface-raised);
  backdrop-filter: var(--glass-blur);
  color: var(--color-text);
  box-shadow: var(--shadow-lg);
  overscroll-behavior: contain;

  &.tall {
    block-size: 100dvb;
    max-block-size: none;
    border-block-start: 0;
    padding-block-start: env(safe-area-inset-top);
  }

  /* El panel recibe el foco al abrirse; su contenido ya lo indica */
  &:focus {
    outline: none;
  }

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
    background-color: var(--color-veil);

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
    border-block-start: 0;
    border-inline-start: 1px solid var(--glass-edge);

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
  position: sticky;
  inset-block-start: 0;
  z-index: 1;
  padding: var(--space-4) var(--page-gutter) var(--space-2);
  background-color: var(--color-surface-solid);

  /*
   * Sobre el cristal, la cabecera solo se vuelve sólida al desplazar, para tapar
   * lo que pasa por debajo. Sin animaciones ligadas al scroll, siempre es sólida.
   */
  @supports (animation-timeline: scroll()) {
    background-color: transparent;
    animation: header-solid linear both;
    animation-timeline: scroll();
    animation-range: 0 1rem;
  }
}

@keyframes header-solid {
  to {
    background-color: var(--color-surface-solid);
  }
}

.drawer-title {
  min-inline-size: 0;
  overflow-wrap: anywhere;
  font-size: var(--font-size-lg);
}

.close-button {
  /* El icono, no el área táctil, se alinea con el borde del contenido */
  margin-inline-end: calc((var(--tap-target-min) - 1.25em) / -2);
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

/* Ocupa el alto libre: el contenido puede repartirlo o pegarse al final */
.drawer-body {
  display: grid;
  flex: 1 0 auto;
  grid-template-columns: minmax(0, 1fr);
  padding: var(--space-2) var(--page-gutter) var(--space-5);
}
</style>
