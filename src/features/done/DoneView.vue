<script setup lang="ts">
/** Historial: tareas hechas o archivadas, agrupadas por día. */
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { type DateKey, type Task, toDateKey } from '@/domain'
import { projectRepository, taskRepository, useLiveQuery } from '@/data'
import PageView from '@/shared/components/PageView.vue'
import { useToday } from '@/shared/composables/useToday'
import { capitalize, formatRelativeDay } from '@/shared/format'
import TaskList from '@/features/tasks/TaskList.vue'

const route = useRoute()
const today = useToday()
const showArchived = computed(() => route.query.ver === 'archivadas')

const { data: completed, loading: loadingCompleted } = useLiveQuery(
  () => taskRepository.completed(),
  [],
)
const { data: archived, loading: loadingArchived } = useLiveQuery(
  () => taskRepository.byStatus('archived'),
  [],
)
const { data: projects } = useLiveQuery(() => projectRepository.all(), [])

const loading = computed(() =>
  showArchived.value ? loadingArchived.value : loadingCompleted.value,
)

const days = computed(() => {
  const entries = showArchived.value
    ? archived.value
        .map((task) => ({ task, at: task.updatedAt }))
        .sort((a, b) => b.at.localeCompare(a.at))
    : completed.value.map(({ task, completedAt }) => ({ task, at: completedAt }))

  const byDay = new Map<DateKey, Task[]>()
  for (const { task, at } of entries) {
    const day = toDateKey(new Date(at))
    byDay.set(day, [...(byDay.get(day) ?? []), task])
  }
  return [...byDay].map(([day, tasks]) => ({ day, tasks }))
})
</script>

<template>
  <PageView title="Hechas">
    <nav class="tabs" aria-label="Tipo de tareas">
      <RouterLink :to="{ name: 'done' }" :data-current="!showArchived || undefined">Hechas</RouterLink>
      <RouterLink
        :to="{ name: 'done', query: { ver: 'archivadas' } }"
        :data-current="showArchived || undefined"
      >
        Archivadas
      </RouterLink>
    </nav>

    <template v-if="!loading">
      <TaskList
        v-for="group in days"
        :key="group.day"
        :title="capitalize(formatRelativeDay(group.day, today))"
        :tasks="group.tasks"
        :projects="projects"
      />
      <div v-if="!days.length" class="empty-state">
        <template v-if="showArchived">
          <p class="empty-title">No hay tareas archivadas</p>
          <p>Archiva desde el detalle lo que no vas a hacer pero quieres conservar.</p>
        </template>
        <template v-else>
          <p class="empty-title">Aún no hay tareas hechas</p>
          <p>Cuando completes una, la encontrarás aquí.</p>
        </template>
      </div>
    </template>
  </PageView>
</template>

<style scoped>
.tabs {
  display: flex;
  gap: var(--space-1);
  justify-self: start;
  padding: var(--space-1);
  border-radius: var(--radius-control);
  background-color: var(--color-surface-hover);
  box-shadow: inset 0 0 0 1px var(--glass-edge);

  & a {
    display: grid;
    place-items: center;
    min-block-size: 2.25rem;
    padding-inline: var(--space-4);
    border-radius: var(--radius-control);
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    text-decoration: none;

    &:hover {
      color: var(--color-text);
    }

    &[data-current] {
      background-color: var(--color-surface);
      color: var(--color-text);
      box-shadow: var(--shadow-sm);
    }
  }
}

@media (forced-colors: active) {
  .tabs a[data-current] {
    outline: 2px solid CanvasText;
  }
}
</style>
