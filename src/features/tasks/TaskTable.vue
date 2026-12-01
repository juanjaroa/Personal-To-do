<script setup lang="ts">
/**
 * Tabla de tareas reutilizable con edición directa de los campos principales.
 * Los cambios se guardan al instante (un campo por operación) y el título
 * abre el detalle completo de la tarea.
 */
import { computed } from 'vue'
import {
  isOverdue,
  type Project,
  type Task,
  type TaskChanges,
  TASK_STATUSES,
  toDateKey,
} from '@/domain'
import { taskRepository } from '@/data'
import AppIcon from '@/shared/components/AppIcon.vue'
import { useToast } from '@/shared/composables/useToast'
import { formatDateTime } from '@/shared/format'
import { STATUS_LABELS } from '@/shared/labels'
import { useTaskDetail } from '@/features/task-detail/useTaskDetail'

export type TaskAction = 'complete' | 'archive'

const props = withDefaults(
  defineProps<{
    tasks: readonly Task[]
    projects: readonly Project[]
    /** Nombre accesible de la tabla. */
    label: string
    actions?: TaskAction[]
  }>(),
  { actions: () => ['complete', 'archive'] },
)

const { openTask } = useTaskDetail()
const toast = useToast()
const today = toDateKey(new Date())

const projectNames = computed(() => new Map(props.projects.map((p) => [p.id, p.name])))

async function update(task: Task, changes: TaskChanges, message?: string) {
  try {
    await taskRepository.update(task.id, changes)
    if (message) toast.show(message)
  } catch {
    toast.show('No se pudo guardar el cambio', 'error')
  }
}

function onStatus(task: Task, event: Event) {
  const status = (event.target as HTMLSelectElement).value as Task['status']
  const message =
    status === 'completed' || status === 'archived'
      ? `«${task.title}» movida a ${STATUS_LABELS[status]}`
      : undefined
  update(task, { status }, message)
}

function onDueDate(task: Task, event: Event) {
  update(task, { dueDate: (event.target as HTMLInputElement).value || null })
}

function onProject(task: Task, event: Event) {
  update(task, { projectId: (event.target as HTMLSelectElement).value || null })
}
</script>

<template>
  <div class="table-wrapper" role="region" :aria-label="label" tabindex="0">
    <table class="task-table">
      <!-- Anchos comunes para que las columnas se alineen entre tablas -->
      <colgroup>
        <col />
        <col class="col-status" />
        <col class="col-due" />
        <col class="col-project" />
        <col class="col-updated" />
        <col v-if="actions.length" class="col-actions" />
      </colgroup>
      <thead>
        <tr>
          <th scope="col">Task</th>
          <th scope="col">Status</th>
          <th scope="col">Due date</th>
          <th scope="col">Project</th>
          <th scope="col">Updated</th>
          <th v-if="actions.length" scope="col"><span class="visually-hidden">Acciones</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="task in tasks" :key="task.id" :data-overdue="isOverdue(task, today) || undefined">
          <th scope="row" class="cell-title">
            <button type="button" class="title-button" @click="openTask(task.id)">
              {{ task.title }}
            </button>
          </th>
          <td data-label="Status">
            <select
              class="cell-input"
              :value="task.status"
              :aria-label="`Estado de ${task.title}`"
              @change="onStatus(task, $event)"
            >
              <option v-for="s in TASK_STATUSES" :key="s" :value="s">{{ STATUS_LABELS[s] }}</option>
            </select>
          </td>
          <td data-label="Due date">
            <div class="due">
              <input
                type="date"
                class="cell-input"
                :value="task.dueDate ?? ''"
                :aria-label="`Fecha límite de ${task.title}`"
                @change="onDueDate(task, $event)"
              />
              <span v-if="isOverdue(task, today)" class="overdue-badge">Vencida</span>
            </div>
          </td>
          <td data-label="Project">
            <select
              class="cell-input"
              :value="task.projectId ?? ''"
              :aria-label="`Proyecto de ${task.title}`"
              @change="onProject(task, $event)"
            >
              <option value="">Sin proyecto</option>
              <option v-for="p in projects" :key="p.id" :value="p.id">{{ p.name }}</option>
              <!-- Conserva el valor si el proyecto ya no está en la lista -->
              <option
                v-if="task.projectId && !projectNames.has(task.projectId)"
                :value="task.projectId"
              >
                (Proyecto no disponible)
              </option>
            </select>
          </td>
          <td data-label="Updated" class="cell-updated">
            <time :datetime="task.updatedAt">{{ formatDateTime(task.updatedAt) }}</time>
          </td>
          <td v-if="actions.length" class="cell-actions">
            <button
              v-if="actions.includes('complete')"
              type="button"
              class="icon-button"
              :title="`Completar «${task.title}»`"
              @click="update(task, { status: 'completed' }, `«${task.title}» completada`)"
            >
              <AppIcon name="check" />
              <span class="visually-hidden">Completar «{{ task.title }}»</span>
            </button>
            <button
              v-if="actions.includes('archive')"
              type="button"
              class="icon-button"
              :title="`Archivar «${task.title}»`"
              @click="update(task, { status: 'archived' }, `«${task.title}» archivada`)"
            >
              <AppIcon name="archived" />
              <span class="visually-hidden">Archivar «{{ task.title }}»</span>
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.table-wrapper {
  container-type: inline-size;
  overflow-x: auto;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background-color: var(--color-surface);
}

.task-table {
  inline-size: 100%;
  min-inline-size: 44rem;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0;
  font-size: var(--font-size-sm);

  & :is(th, td) {
    padding: var(--row-padding-block) var(--space-3);
    text-align: start;
    vertical-align: middle;
  }

  & thead th {
    font-weight: var(--font-weight-medium);
    color: var(--color-text-muted);
    white-space: nowrap;
    border-block-end: 1px solid var(--color-border);
  }

  & tbody tr:not(:last-child) > * {
    border-block-end: 1px solid var(--color-border);
  }

  & tbody tr:hover > * {
    background-color: var(--color-surface-hover);
  }
}

.col-status { inline-size: 9rem; }
.col-due { inline-size: 13rem; }
.col-project { inline-size: 10rem; }
.col-updated { inline-size: 10rem; }
.col-actions { inline-size: 6rem; }

.cell-title {
  font-weight: var(--font-weight-normal);
  overflow-wrap: anywhere;
}

.cell-input {
  max-inline-size: 100%;
}

.title-button {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text);
  text-align: start;
  font-weight: var(--font-weight-medium);

  &:hover {
    color: var(--color-accent);
    text-decoration: underline;
  }
}

/* Controles de edición directa: discretos hasta interactuar */
.cell-input {
  min-block-size: var(--control-height);
  padding-inline: var(--space-2);
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  background-color: transparent;
  font-size: inherit;

  &:hover,
  &:focus-visible {
    border-color: var(--color-border-strong);
    background-color: var(--color-surface);
  }
}

.due {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-1) var(--space-2);
}

.overdue-badge {
  padding: 0 var(--space-2);
  border: 1px solid var(--color-danger);
  border-radius: var(--radius-full);
  color: var(--color-danger);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
}

.cell-updated {
  color: var(--color-text-muted);
  white-space: nowrap;
}

.cell-actions {
  white-space: nowrap;
  text-align: end;
}

.icon-button {
  display: inline-grid;
  place-items: center;
  inline-size: 2.25rem;
  block-size: 2.25rem;
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: transparent;
  color: var(--color-text-muted);

  &:hover {
    background-color: var(--color-bg);
    color: var(--color-accent);
  }
}

/* Espacio reducido: cada fila se muestra como una tarjeta con etiquetas */
@container (width < 44rem) {
  .task-table,
  .task-table :is(tbody, tr, th, td) {
    display: block;
  }

  .task-table {
    min-inline-size: 0;
  }

  .task-table thead {
    display: none;
  }

  .task-table tbody tr {
    display: grid;
    grid-template-columns: auto 1fr;
    align-items: center;
    padding: var(--space-2) var(--space-3);

    & > * {
      padding: var(--space-1) 0;
      border: 0 !important;
    }
  }

  .cell-title {
    grid-column: 1 / -1;
    min-inline-size: 0;
  }

  .task-table td[data-label] {
    display: grid;
    grid-template-columns: subgrid;
    grid-column: 1 / -1;
    align-items: center;

    &::before {
      content: attr(data-label);
      color: var(--color-text-muted);
      font-size: var(--font-size-xs);
      padding-inline-end: var(--space-3);
    }
  }

  .cell-updated time {
    padding: var(--space-2);
  }

  .cell-actions {
    grid-column: 1 / -1;
    text-align: start;
  }
}
</style>
