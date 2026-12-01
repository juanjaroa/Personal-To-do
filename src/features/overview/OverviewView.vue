<script setup lang="ts">
import { computed, ref } from 'vue'
import { compareDueDate, type Task, TASK_PRIORITIES, type TaskPriority } from '@/domain'
import { projectRepository, taskRepository, useLiveQuery } from '@/data'
import AppIcon from '@/shared/components/AppIcon.vue'
import PageView from '@/shared/components/PageView.vue'
import { PRIORITY_LABELS } from '@/shared/labels'
import TaskTable from '@/features/tasks/TaskTable.vue'

const COLLAPSED_KEY = 'overview.collapsed'

const { data: tasks, loading } = useLiveQuery(() => taskRepository.overview(), [])
const { data: projects } = useLiveQuery(() => projectRepository.all(), [])
const { data: inbox } = useLiveQuery(() => taskRepository.inbox(), [])

/** Por fecha límite (sin fecha al final) y, a igualdad, lo más reciente primero. */
function byDueDateThenUpdated(a: Task, b: Task) {
  return compareDueDate(a, b) || b.updatedAt.localeCompare(a.updatedAt)
}

const sections = computed(() =>
  TASK_PRIORITIES.map((priority) => ({
    priority,
    tasks: tasks.value.filter((t) => t.priority === priority).sort(byDueDateThenUpdated),
  })),
)

/** Estado de secciones contraídas, conservado entre visitas. */
function readCollapsed(): TaskPriority[] {
  try {
    return JSON.parse(localStorage.getItem(COLLAPSED_KEY) ?? '[]')
  } catch {
    return []
  }
}
const collapsed = ref<TaskPriority[]>(readCollapsed())

function onToggle(priority: TaskPriority, event: Event) {
  const open = (event.target as HTMLDetailsElement).open
  const next = collapsed.value.filter((p) => p !== priority)
  if (!open) next.push(priority)
  collapsed.value = next
  try {
    localStorage.setItem(COLLAPSED_KEY, JSON.stringify(next))
  } catch {
    // Sin almacenamiento disponible: el estado solo dura la sesión.
  }
}
</script>

<template>
  <PageView title="Overview">
    <RouterLink v-if="inbox.length" :to="{ name: 'inbox' }" class="inbox-hint">
      <AppIcon name="inbox" />
      {{ inbox.length === 1 ? 'Tienes 1 tarea' : `Tienes ${inbox.length} tareas` }} en Inbox por
      organizar
    </RouterLink>

    <p v-if="!loading && tasks.length === 0" class="empty">
      No hay tareas pendientes en la vista general. Crea una con «Nueva tarea» y confírmala desde
      Inbox.
    </p>

    <div class="sections">
      <details
        v-for="section in sections"
        :key="section.priority"
        class="section"
        :data-priority="section.priority"
        :open="!collapsed.includes(section.priority)"
        @toggle="onToggle(section.priority, $event)"
      >
        <summary>
          <AppIcon name="chevron" class="chevron" />
          <span class="priority-dot" aria-hidden="true"></span>
          <span class="section-label">{{ PRIORITY_LABELS[section.priority] }}</span>
          <span class="count">
            {{ section.tasks.length }}
            <span class="visually-hidden">{{ section.tasks.length === 1 ? 'tarea' : 'tareas' }}</span>
          </span>
        </summary>
        <div class="section-content">
          <TaskTable
            v-if="section.tasks.length"
            :tasks="section.tasks"
            :projects="projects"
            :label="`Tareas con prioridad ${PRIORITY_LABELS[section.priority]}`"
          />
          <p v-else class="section-empty">Sin tareas con esta prioridad.</p>
        </div>
      </details>
    </div>
  </PageView>
</template>

<style scoped>
.inbox-hint {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  justify-self: start;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  background-color: color-mix(in oklch, var(--color-accent) 10%, transparent);
  font-size: var(--font-size-sm);
}

.empty,
.section-empty {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.sections {
  display: grid;
  gap: var(--space-4);
}

.section {
  --priority-color: var(--color-priority-none);

  &[data-priority='critical'] { --priority-color: var(--color-priority-critical); }
  &[data-priority='high'] { --priority-color: var(--color-priority-high); }
  &[data-priority='medium'] { --priority-color: var(--color-priority-medium); }
  &[data-priority='low'] { --priority-color: var(--color-priority-low); }
}

summary {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  inline-size: fit-content;
  padding: var(--space-2) var(--space-2) var(--space-2) 0;
  list-style: none;
  font-weight: var(--font-weight-bold);
  border-radius: var(--radius-sm);

  &::-webkit-details-marker {
    display: none;
  }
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

.priority-dot {
  inline-size: 0.625rem;
  block-size: 0.625rem;
  border-radius: var(--radius-full);
  background-color: var(--priority-color);
}

.count {
  min-inline-size: 1.5rem;
  padding: 0 var(--space-2);
  border-radius: var(--radius-full);
  background-color: var(--color-surface-hover);
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
  text-align: center;
}

.section-content {
  padding-block-start: var(--space-2);
}
</style>
