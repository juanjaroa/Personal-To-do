<script setup lang="ts">
/** Selector de proyecto: SelectMenu con el icono y el color de cada proyecto. */
import { computed } from 'vue'
import type { Project } from '@/domain'
import SelectMenu from '@/shared/components/SelectMenu.vue'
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

const options = computed(() => [
  { value: null, label: 'Sin proyecto' },
  ...props.projects.map((p) => ({ value: p.id, label: p.name })),
])
const byId = computed(() => new Map(props.projects.map((p) => [p.id, p])))
</script>

<template>
  <SelectMenu
    :id="id"
    :model-value="modelValue"
    :options="options"
    label="Proyecto"
    :variant="variant"
    :placeholder="variant === 'chip' ? 'Proyecto' : undefined"
    :placeholder-value="null"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <template #selected="{ option }">
      <span
        v-if="option?.value && byId.get(option.value)"
        class="project"
        v-bind="projectColorAttrs(byId.get(option.value)!.color)"
      >
        <ProjectIcon :icon="byId.get(option.value)!.icon" size="sm" />
        <span class="text">{{ option.label }}</span>
      </span>
      <span v-else class="text">{{ option?.label }}</span>
    </template>
    <template #option="{ option }">
      <span
        v-if="option.value && byId.get(option.value)"
        class="project"
        v-bind="projectColorAttrs(byId.get(option.value)!.color)"
      >
        <ProjectIcon :icon="byId.get(option.value)!.icon" tile size="sm" />
        <span class="text">{{ option.label }}</span>
      </span>
      <span v-else class="project">
        <span class="none-icon" aria-hidden="true"></span>
        <span class="text">{{ option.label }}</span>
      </span>
    </template>
  </SelectMenu>
</template>

<style scoped>
.project {
  display: inline-flex;
  flex: 1;
  align-items: center;
  gap: var(--space-3);
  min-inline-size: 0;
}

.text {
  min-inline-size: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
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
