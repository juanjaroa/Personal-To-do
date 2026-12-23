<script setup lang="ts">
/**
 * Icono de un proyecto. En mosaico: cuadrado redondeado del color del proyecto
 * con el icono oscuro encima. Sin mosaico: el icono del color del proyecto.
 * El color llega por `--project-color` (ver projectColorAttrs). Decorativo:
 * el nombre del proyecto siempre está escrito al lado.
 */
import type { ProjectIcon } from '@/domain'
import { projectIconFor } from './projectIcons'

withDefaults(defineProps<{ icon: ProjectIcon | null; tile?: boolean; size?: 'sm' | 'md' | 'lg' }>(), {
  tile: false,
  size: 'md',
})
</script>

<template>
  <span class="project-icon" :class="[size, { tile }]" aria-hidden="true">
    <component :is="projectIconFor(icon).component" class="glyph" :stroke-width="2" />
  </span>
</template>

<style scoped>
.project-icon {
  display: inline-grid;
  place-items: center;
  flex-shrink: 0;
  /*
   * Icono suelto: el color del proyecto aclarado (mismo tono) para que se lea
   * sobre los fondos verdes. En claro el fondo es más luminoso y hace falta
   * aclararlo más; en oscuro conserva todo su croma. Medido: 4,5:1 o más con
   * toda la paleta y con colores propios.
   */
  color: light-dark(
    oklch(from var(--project-color, var(--color-text-muted)) var(--project-ink-light-l) var(--project-ink-light-c) h),
    oklch(from var(--project-color, var(--color-text-muted)) max(l, 0.85) c h)
  );

  & .glyph {
    inline-size: 1em;
    block-size: 1em;
  }

  &.sm {
    font-size: 0.875rem;
  }

  &.md {
    font-size: 1.25rem;
  }

  &.lg {
    font-size: 1.75rem;
  }

  &.tile {
    inline-size: 2.2em;
    block-size: 2.2em;
    border-radius: 0.6em;
    /*
     * Fondo del color del proyecto, con luminosidad mínima de 0,72 para que el
     * icono oscuro se lea también con colores propios oscuros. Sin color: verde
     * claro neutro.
     */
    background-color: oklch(from var(--project-color, var(--color-text-muted)) max(l, 0.76) c h);
    color: oklch(from var(--project-color, var(--color-text-muted)) var(--project-tile-ink-l) c h);
  }
}
</style>
