<script setup lang="ts">
/** Tarjeta con una lista de tareas, su encabezado y el número de elementos. */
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
    /**
     * Dentro de una tarjeta que ya muestra el título: sin tarjeta propia y con el
     * encabezado solo para lectores de pantalla.
     */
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
  <section :aria-labelledby="titleId" class="task-list" :class="{ card: !hideTitle }">
    <h2 :id="titleId" class="group-title" :class="{ 'visually-hidden': hideTitle }" :data-tone="tone">
      <span class="title-text">{{ title }}</span>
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
/* La última fila ya trae su propio aire */
.task-list.card {
  padding-block-end: var(--space-1);
}

.group-title {
  display: flex;
  align-items: baseline;
  gap: var(--space-2);
  padding-block-end: var(--space-2);
  border-block-end: 1px solid var(--color-border);
  font-size: var(--font-size-md);

  /* Vencidas: mismo estilo que la fecha vencida de cada tarea */
  &[data-tone='danger'] .title-text {
    padding-inline: var(--overdue-pad);
    border-radius: var(--radius-full);
    background-color: var(--overdue-bg);
    color: var(--overdue-fg);
  }
}

.count {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-normal);
}

.rows {
  margin-inline: calc(-1 * var(--row-inset));
  padding-block-start: var(--space-1);
}
</style>
