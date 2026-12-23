<script setup lang="ts">
/** Pantalla principal: qué toca ahora, qué viene después y qué queda sin fecha. */
import { computed } from 'vue'
import { DUE_GROUPS, groupByDue, toDateKey } from '@/domain'
import { projectRepository, taskRepository, useLiveQuery } from '@/data'
import AppIcon from '@/shared/components/AppIcon.vue'
import PageView from '@/shared/components/PageView.vue'
import { useToday } from '@/shared/composables/useToday'
import { capitalize, formatLongDay } from '@/shared/format'
import { DUE_GROUP_LABELS } from '@/shared/labels'
import TaskComposer from '@/features/composer/TaskComposer.vue'
import TaskList from '@/features/tasks/TaskList.vue'

const today = useToday()
const { data: tasks, loading } = useLiveQuery(() => taskRepository.active(), [])
const { data: projects } = useLiveQuery(() => projectRepository.all(), [])
const { data: completed } = useLiveQuery(() => taskRepository.completed(), [])

const groups = computed(() => {
  const byDue = groupByDue(tasks.value, today.value)
  return DUE_GROUPS.map((name) => ({ name, tasks: byDue[name] })).filter((g) => g.tasks.length)
})

const doneToday = computed(() =>
  completed.value
    .filter((c) => toDateKey(new Date(c.completedAt)) === today.value)
    .map((c) => c.task),
)
</script>

<template>
  <PageView title="Hoy" :subtitle="capitalize(formatLongDay(today))">
    <TaskComposer class="desktop-only" />

    <template v-if="!loading">
      <TaskList
        v-for="group in groups"
        :key="group.name"
        :title="DUE_GROUP_LABELS[group.name]"
        :tasks="group.tasks"
        :projects="projects"
        :tone="group.name === 'overdue' ? 'danger' : 'default'"
      />

      <div v-if="!groups.length" class="empty-state">
        <p class="empty-title">{{ doneToday.length ? 'Todo hecho' : 'No tienes tareas pendientes' }}</p>
        <p>Añade lo que tengas en mente. Basta con escribirlo; la fecha puede esperar.</p>
      </div>

      <details v-if="doneToday.length" class="done">
        <summary>
          <AppIcon name="chevron" class="chevron" />
          Hechas hoy
          <span class="count">{{ doneToday.length }}</span>
        </summary>
        <TaskList title="Hechas hoy" hide-title :tasks="doneToday" :projects="projects" />
      </details>
    </template>
  </PageView>
</template>

<style scoped>
summary {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  inline-size: fit-content;
  min-block-size: var(--tap-target-min);
  /* Sobresale como las filas para que el texto quede en el margen */
  margin-inline-start: calc(-1 * var(--row-inset));
  padding-inline: var(--row-inset);
  border-radius: var(--radius-md);
  color: var(--color-text-muted);
  font-weight: var(--font-weight-medium);
  list-style: none;

  &::-webkit-details-marker {
    display: none;
  }

  &:hover {
    background-color: var(--color-surface-hover);
  }
}

.count {
  font-weight: var(--font-weight-normal);
}

.chevron {
  rotate: -90deg;

  details[open] > summary > & {
    rotate: 0deg;
  }

  @media (prefers-reduced-motion: no-preference) {
    transition: rotate var(--duration-fast) var(--ease-out);
  }
}
</style>
