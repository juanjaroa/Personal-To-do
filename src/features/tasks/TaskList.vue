<script setup lang="ts">
/** Lista de tareas con encabezado y número de elementos. */
import { computed, useId } from 'vue'
import type { Project, Task } from '@/domain'
import TaskRow from './TaskRow.vue'

const props = withDefaults(
  defineProps<{
    tasks: readonly Task[]
    projects: readonly Project[]
    title: string
    tone?: 'default' | 'danger'
    /** Dentro de un proyecto no hace falta repetir su nombre en cada fila. */
    hideProject?: boolean
    /** Deja el encabezado solo para lectores de pantalla. */
    hideTitle?: boolean
  }>(),
  { tone: 'default' },
)

const titleId = useId()
const projectsById = computed(() => new Map(props.projects.map((p) => [p.id, p])))

function projectOf(task: Task) {
  return props.hideProject || !task.projectId ? undefined : projectsById.value.get(task.projectId)
}
</script>

<template>
  <section :aria-labelledby="titleId">
    <h2 :id="titleId" class="group-title" :class="{ 'visually-hidden': hideTitle }" :data-tone="tone">
      {{ title }}
      <span class="count">
        {{ tasks.length }}
        <span class="visually-hidden">{{ tasks.length === 1 ? 'tarea' : 'tareas' }}</span>
      </span>
    </h2>
    <ul role="list" class="rows">
      <TaskRow v-for="task in tasks" :key="task.id" :task="task" :project="projectOf(task)" />
    </ul>
  </section>
</template>

<style scoped>
.group-title {
  display: flex;
  align-items: baseline;
  gap: var(--space-2);
  padding: 0 var(--space-3) var(--space-2);
  border-block-end: 1px solid var(--color-border);
  font-size: var(--font-size-md);

  &[data-tone='danger'] {
    color: var(--color-danger);
  }
}

.count {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-normal);
}

.rows {
  padding-block-start: var(--space-1);
}
</style>
