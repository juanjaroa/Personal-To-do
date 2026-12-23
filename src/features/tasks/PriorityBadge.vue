<script setup lang="ts">
/**
 * Etiqueta de prioridad: píldora de color con su nombre (nunca solo color).
 * La usan las filas de tareas y el selector de prioridad. Colores en tokens.css.
 */
import type { TaskPriority } from '@/domain'
import { PRIORITY_LABELS } from '@/shared/labels'

withDefaults(defineProps<{ priority: TaskPriority; srPrefix?: boolean }>(), { srPrefix: false })
</script>

<template>
  <span class="priority" :data-priority="priority">
    <span v-if="srPrefix" class="visually-hidden">Prioridad </span>{{ PRIORITY_LABELS[priority] }}
  </span>
</template>

<style scoped>
.priority {
  padding-inline: var(--priority-pad);
  border-radius: var(--radius-full);
  font-weight: var(--font-weight-medium);
  white-space: nowrap;

  &[data-priority='critical'] {
    background-color: var(--priority-critical-bg);
    color: var(--priority-critical-fg);
  }

  &[data-priority='high'] {
    background-color: var(--priority-high-bg);
    color: var(--priority-high-fg);
  }

  &[data-priority='medium'] {
    background-color: var(--priority-medium-bg);
    color: var(--priority-medium-fg);
  }

  &[data-priority='low'] {
    background-color: var(--priority-low-bg);
    color: var(--priority-low-fg);
  }

  &[data-priority='none'] {
    color: var(--color-text-muted);
  }
}
</style>
