<script setup lang="ts">
/**
 * Selector de proyecto con su icono y color. Un <select> nativo no puede
 * mostrar iconos, así que es un botón que abre un menú (mismo patrón que
 * DateMenu: popover anclado al botón).
 */
import { computed, useId, useTemplateRef } from 'vue'
import type { Project } from '@/domain'
import AppIcon from '@/shared/components/AppIcon.vue'
import ProjectIcon from './ProjectIcon.vue'
import { projectColorAttrs } from './projectColors'

const props = withDefaults(
  defineProps<{
    modelValue: string | null
    projects: readonly Project[]
    /** Estilo del botón: chip en el composer, campo en el detalle de la tarea. */
    variant?: 'chip' | 'field'
    /** id del botón, para asociarle un <label>. */
    id?: string
  }>(),
  { variant: 'chip', id: undefined },
)
const emit = defineEmits<{ 'update:modelValue': [value: string | null] }>()

const menuId = useId()
const anchorName = `--project-${menuId.replace(/[^\w-]/g, '')}`
const menu = useTemplateRef<HTMLElement>('menu')

const selected = computed(() => props.projects.find((p) => p.id === props.modelValue))

function choose(value: string | null) {
  menu.value?.hidePopover()
  if (value !== props.modelValue) emit('update:modelValue', value)
}
</script>

<template>
  <button
    :id="id"
    type="button"
    class="project-button"
    :class="[variant, { empty: !selected }]"
    :popovertarget="menuId"
    :aria-label="`Proyecto: ${selected?.name ?? 'sin proyecto'}. Cambiar`"
    :style="{ anchorName }"
  >
    <span v-if="selected" class="current" v-bind="projectColorAttrs(selected.color)">
      <ProjectIcon :icon="selected.icon" size="sm" />
      <span class="name">{{ selected.name }}</span>
    </span>
    <span v-else class="name">{{ variant === 'chip' ? 'Proyecto' : 'Sin proyecto' }}</span>
    <AppIcon name="chevron" class="chevron" />
  </button>

  <div
    :id="menuId"
    ref="menu"
    popover="auto"
    class="project-menu"
    role="group"
    aria-label="Elegir proyecto"
    :style="{ positionAnchor: anchorName }"
  >
    <button
      type="button"
      class="option"
      :aria-pressed="modelValue === null"
      @click="choose(null)"
    >
      <span class="none-icon" aria-hidden="true"></span>
      Sin proyecto
    </button>
    <button
      v-for="project in projects"
      :key="project.id"
      type="button"
      class="option"
      :aria-pressed="modelValue === project.id"
      v-bind="projectColorAttrs(project.color)"
      @click="choose(project.id)"
    >
      <ProjectIcon :icon="project.icon" tile size="sm" />
      <span class="name">{{ project.name }}</span>
    </button>
  </div>
</template>

<style scoped>
.project-button {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  max-inline-size: 100%;
  border: 0;
  background-color: var(--color-field);
  color: var(--color-text);
  font-size: var(--font-size-sm);

  &:hover {
    background-color: var(--color-surface-hover);
  }

  &.empty {
    color: var(--color-text-muted);
  }

  &.chip {
    min-block-size: 2.25rem;
    max-inline-size: 12rem;
    padding-inline: var(--space-3);
    border-radius: var(--radius-control);
  }

  &.field {
    justify-content: space-between;
    inline-size: 100%;
    min-block-size: var(--control-height);
    padding-inline: var(--space-4);
    border-radius: var(--radius-field);
    font-size: inherit;
  }
}

.current {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-inline-size: 0;
}

.name {
  flex: 1;
  min-inline-size: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chevron {
  flex-shrink: 0;
  color: var(--color-text-muted);
}

.project-menu {
  inline-size: 16rem;
  max-block-size: min(24rem, 70vh);
  overflow-x: hidden;
  overflow-y: auto;
  padding: var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background-color: var(--color-surface-raised);
  color: var(--color-text);
  box-shadow: var(--shadow-lg);
  font-size: var(--font-size-sm);

  &:popover-open {
    display: grid;
    align-content: start;
  }

  /* Sin anclaje CSS, el navegador centra el menú en la pantalla */
  @supports (position-area: block-end) {
    inset: auto;
    margin: var(--space-1) 0;
    position-area: block-end span-inline-end;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
  }
}

/* min-inline-size: 0 permite recortar con «…» los nombres largos */
.option {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-inline-size: 0;
  min-block-size: 2.75rem;
  padding-inline: var(--space-2);
  border: 0;
  border-radius: var(--radius-md);
  background: transparent;
  text-align: start;

  &:hover {
    background-color: var(--color-surface-hover);
  }

  &[aria-pressed='true'] {
    font-weight: var(--font-weight-bold);
    color: var(--color-accent-text);
  }
}

/* Hueco del mismo tamaño que el mosaico, para alinear «Sin proyecto» */
.none-icon {
  inline-size: calc(0.875rem * 2.2);
  block-size: calc(0.875rem * 2.2);
  flex-shrink: 0;
  border: 1px dashed var(--color-border-strong);
  border-radius: calc(0.875rem * 0.6);
}
</style>
