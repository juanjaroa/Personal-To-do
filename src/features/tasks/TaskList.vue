<script setup lang="ts">
/** Lista de tareas en su tarjeta, con encabezado y número de elementos. */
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
    /** Sin tarjeta propia, para ir dentro de otra. */
    flat?: boolean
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
  <section :aria-labelledby="titleId" class="task-list" :class="{ card: !flat }">
    <div class="head" :class="{ 'visually-hidden': hideTitle }">
      <h2 :id="titleId" class="group-title" :data-tone="tone">
        <span class="title-text">{{ title }}</span>
        <span class="count">
          {{ tasks.length }}
          <span class="visually-hidden">{{ tasks.length === 1 ? 'tarea' : 'tareas' }}</span>
        </span>
      </h2>
      <!-- Controles de la lista, a la derecha del título (p. ej. el orden) -->
      <slot name="actions" />
    </div>
    <ul role="list" class="rows">
      <TaskRow v-for="task in tasks" :key="task.id" :task="task" :project="projectOf(task)" />
    </ul>
  </section>
</template>

<style scoped>
/* Un control largo en la cabecera se recorta en vez de ensanchar la lista */
.task-list {
  min-inline-size: 0;
}

/* La última fila ya trae su propio aire */
.task-list.card {
  padding-block-end: var(--space-1);
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding-block-end: var(--space-3);
  background: var(--divider);
  background-position: 50% 100%;

  & > :deep(button) {
    min-inline-size: 0;
  }
}

.group-title {
  display: flex;
  flex: none;
  align-items: baseline;
  gap: var(--space-2);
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
}
</style>
