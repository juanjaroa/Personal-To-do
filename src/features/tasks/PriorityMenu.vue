<script setup lang="ts">
/** Selector de prioridad: SelectMenu con cada opción como su etiqueta de color. */
import { TASK_PRIORITIES, type TaskPriority } from '@/domain'
import SelectMenu from '@/shared/components/SelectMenu.vue'
import { PRIORITY_LABELS } from '@/shared/labels'
import PriorityBadge from './PriorityBadge.vue'

withDefaults(
  defineProps<{
    modelValue: TaskPriority
    /** Chip en el composer (muestra «Prioridad» sin valor) o campo en formularios. */
    variant?: 'chip' | 'field'
    id?: string
  }>(),
  { variant: 'field', id: undefined },
)
const emit = defineEmits<{ 'update:modelValue': [value: TaskPriority] }>()

const options = TASK_PRIORITIES.map((p) => ({ value: p, label: PRIORITY_LABELS[p] }))
</script>

<template>
  <SelectMenu
    :id="id"
    :model-value="modelValue"
    :options="options"
    label="Prioridad"
    :variant="variant"
    :placeholder="variant === 'chip' ? 'Prioridad' : undefined"
    placeholder-value="none"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <template #selected="{ option }">
      <PriorityBadge v-if="option" :priority="option.value" />
    </template>
    <template #option="{ option }">
      <PriorityBadge :priority="option.value" />
    </template>
  </SelectMenu>
</template>
