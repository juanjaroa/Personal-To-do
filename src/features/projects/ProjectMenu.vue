<script setup lang="ts">
/**
 * Selector de proyecto: SelectMenu con el icono y el color de cada proyecto.
 * Sirve para elegir el proyecto de una tarea y para filtrar (Buscar), donde
 * hay además una opción «Todos» y el valor de «Sin proyecto» es otro.
 */
import { computed } from 'vue'
import type { Project } from '@/domain'
import SelectMenu from '@/shared/components/SelectMenu.vue'
import ProjectLabel from './ProjectLabel.vue'

const props = withDefaults(
  defineProps<{
    modelValue: string | null
    projects: readonly Project[]
    /** Estilo del botón: chip en el composer, campo en formularios y filtros. */
    variant?: 'chip' | 'field'
    /** id del botón, para asociarle un <label>. */
    id?: string
    /** Valor que representa «Sin proyecto» (null al editar una tarea). */
    noneValue?: string | null
    /** Opción previa a «Sin proyecto», p. ej. «Todos» en un filtro. */
    anyOption?: { value: string | null; label: string }
  }>(),
  { variant: 'chip', id: undefined, noneValue: null, anyOption: undefined },
)
const emit = defineEmits<{ 'update:modelValue': [value: string | null] }>()

const options = computed(() => [
  ...(props.anyOption ? [props.anyOption] : []),
  { value: props.noneValue as string | null, label: 'Sin proyecto' },
  ...props.projects.map((p) => ({ value: p.id as string | null, label: p.name })),
])
const byId = computed(() => new Map(props.projects.map((p) => [p.id, p])))
const projectOf = (value: string | null | undefined) =>
  typeof value === 'string' ? byId.value.get(value) : undefined
</script>

<template>
  <SelectMenu
    :id="id"
    :model-value="modelValue"
    :options="options"
    label="Proyecto"
    :variant="variant"
    :placeholder="variant === 'chip' ? 'Proyecto' : undefined"
    :placeholder-value="anyOption ? anyOption.value : noneValue"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <template #selected="{ option }">
      <ProjectLabel v-if="projectOf(option?.value)" :project="projectOf(option?.value)!" />
      <span v-else class="text">{{ option?.label }}</span>
    </template>
    <template #option="{ option }">
      <ProjectLabel v-if="projectOf(option.value)" :project="projectOf(option.value)!" tile />
      <span v-else class="other">
        <span class="none-icon" aria-hidden="true"></span>
        <span class="text">{{ option.label }}</span>
      </span>
    </template>
  </SelectMenu>
</template>

<style scoped>
.other {
  display: inline-flex;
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

/* Hueco del mismo tamaño que el mosaico, para alinear las opciones sin proyecto */
.none-icon {
  inline-size: calc(0.875rem * 2.2);
  block-size: calc(0.875rem * 2.2);
  flex-shrink: 0;
  border: 1px dashed var(--color-border-strong);
  border-radius: calc(0.875rem * 0.6);
}
</style>
