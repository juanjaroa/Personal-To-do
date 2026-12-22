<script lang="ts">
/** Tarea que debe recuperar el foco cuando su fila reaparezca en otro grupo. */
let refocusTaskId: string | null = null
</script>

<script setup lang="ts">
/**
 * Una tarea en una lista: el círculo la completa, el texto abre el detalle y la
 * fecha se cambia sin salir de la lista. Las hechas y archivadas se reactivan.
 */
import { computed, onMounted, useTemplateRef } from 'vue'
import { type DateKey, isActive, isOverdue, type Project, type Task } from '@/domain'
import AppIcon from '@/shared/components/AppIcon.vue'
import DateMenu from '@/shared/components/DateMenu.vue'
import { useToday } from '@/shared/composables/useToday'
import { PRIORITY_LABELS } from '@/shared/labels'
import { projectColorAttrs } from '@/features/projects/projectColors'
import { useTaskDetail } from '@/features/task-detail/useTaskDetail'
import { useTaskActions } from './useTaskActions'

const props = defineProps<{ task: Task; project?: Project }>()

const { openTask } = useTaskDetail()
const { complete, reactivate, setDueDate } = useTaskActions()
const today = useToday()
const row = useTemplateRef<HTMLElement>('row')

const active = computed(() => isActive(props.task))
const overdue = computed(() => isOverdue(props.task, today.value))
const inProgress = computed(() => props.task.status === 'in_progress')
const hasMeta = computed(
  () => inProgress.value || props.task.priority !== 'none' || props.project !== undefined,
)

onMounted(() => {
  if (refocusTaskId !== props.task.id) return
  refocusTaskId = null
  row.value?.querySelector<HTMLElement>('.date-button')?.focus()
})

/** La fila va a desaparecer: con teclado, el foco pasa a la siguiente (o la anterior). */
function moveFocusAway(event: MouseEvent) {
  if (event.detail !== 0) return
  const buttons = [...document.querySelectorAll<HTMLElement>('#main .row-action')]
  const index = buttons.indexOf(event.currentTarget as HTMLElement)
  const target = buttons[index + 1] ?? buttons[index - 1] ?? document.getElementById('main')
  target?.focus()
}

function onComplete(event: MouseEvent) {
  moveFocusAway(event)
  complete(props.task)
}

function onReactivate(event: MouseEvent) {
  moveFocusAway(event)
  reactivate(props.task)
}

async function onDueDate(dueDate: DateKey | null) {
  const id = props.task.id
  if (row.value?.contains(document.activeElement)) refocusTaskId = id
  await setDueDate(props.task, dueDate)
  // Si la tarea sigue en el mismo grupo, la fila no se vuelve a montar: se olvida.
  setTimeout(() => {
    if (refocusTaskId === id) refocusTaskId = null
  }, 500)
}
</script>

<template>
  <li ref="row" class="row" :data-status="task.status" v-bind="projectColorAttrs(project?.color)">
    <button
      v-if="active"
      type="button"
      class="check row-action"
      :aria-label="`Completar «${task.title}»`"
      @click="onComplete"
    >
      <span class="circle"><AppIcon name="check" /></span>
    </button>
    <span v-else class="check" aria-hidden="true">
      <span class="circle" :class="{ filled: task.status === 'completed' }">
        <AppIcon v-if="task.status === 'completed'" name="check" />
      </span>
    </span>

    <button type="button" class="body" @click="openTask(task.id)">
      <span class="title">{{ task.title }}</span>
      <span v-if="hasMeta" class="meta">
        <span v-if="inProgress" class="in-progress">En curso</span>
        <span v-if="task.priority !== 'none'" class="priority" :data-priority="task.priority">
          <span class="visually-hidden">Prioridad</span>
          {{ PRIORITY_LABELS[task.priority] }}
        </span>
        <span v-if="project" class="project">
          <span v-if="project.color" class="project-color" aria-hidden="true"></span>
          <span class="visually-hidden">Proyecto</span>
          <span class="project-name">{{ project.name }}</span>
        </span>
      </span>
    </button>

    <div v-if="active" class="date" :class="{ overdue }">
      <DateMenu :model-value="task.dueDate" :context="task.title" @update:model-value="onDueDate" />
    </div>
    <button
      v-else
      type="button"
      class="reactivate row-action"
      :aria-label="`Reactivar «${task.title}»`"
      @click="onReactivate"
    >
      Reactivar
    </button>
  </li>
</template>

<style scoped>
.row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: start;
  min-block-size: var(--row-height);
  border-radius: var(--radius-md);
  /* Franja de color del proyecto, según la opción de protagonismo */
  box-shadow: inset var(--project-row-stripe, 0) 0 0 var(--project-color, transparent);

  &:hover {
    background-color: var(--color-surface-hover);
  }
}

.check {
  display: grid;
  place-items: center;
  inline-size: 3rem;
  block-size: var(--row-height);
  padding: 0;
  border: 0;
  border-radius: var(--radius-md);
  background: transparent;
}

.circle {
  display: grid;
  place-items: center;
  inline-size: 1.5rem;
  block-size: 1.5rem;
  border: 2px solid var(--color-border-strong);
  border-radius: var(--radius-full);
  color: transparent;
  font-size: 0.75rem;

  & :deep(.icon) {
    stroke-width: 3.5;
  }

  &.filled {
    border-color: var(--color-success);
    background-color: var(--color-success);
    color: var(--color-on-accent);
  }
}

button.check {
  &:hover .circle {
    border-color: var(--color-success);
    color: var(--color-success);
  }

  &:active .circle {
    background-color: var(--color-success);
    color: var(--color-on-accent);
  }
}

.body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.125rem;
  align-content: start;
  align-self: stretch;
  /* La primera línea queda centrada con el círculo y la fecha */
  padding: calc((var(--row-height) - 1lh) / 2) var(--space-2) var(--space-2) 0;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  text-align: start;
}

.title {
  overflow-wrap: anywhere;

  .row[data-status='completed'] & {
    color: var(--color-text-muted);
    text-decoration: line-through;
  }
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0 var(--space-3);
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.in-progress {
  color: var(--color-accent-text);
  font-weight: var(--font-weight-medium);
}

/* Colores y forma según la opción de prioridades (src/styles/options.css) */
.priority {
  padding-inline: var(--priority-pad);
  border-radius: var(--radius-full);
  font-weight: var(--font-weight-medium);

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
}

/* Protagonismo del proyecto según la opción elegida: punto, etiqueta o franja */
.project {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  max-inline-size: 100%;
  padding-inline: var(--project-chip-pad);
  border-radius: var(--radius-full);
  background-color: color-mix(
    in oklch,
    var(--project-color, transparent) var(--project-chip-tint),
    transparent
  );
  color: var(--project-name-color);
}

.project-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.project-color {
  display: var(--project-dot);
  inline-size: 0.5rem;
  block-size: 0.5rem;
  flex-shrink: 0;
  border-radius: var(--radius-full);
  background-color: var(--project-color);
}

.date {
  display: grid;
  align-items: center;
  block-size: var(--row-height);
  padding-inline-end: var(--space-1);
  color: var(--color-text-muted);

  &.overdue {
    color: var(--overdue-fg);
    font-weight: var(--font-weight-medium);

    /* Etiqueta de vencida, según la opción elegida (src/styles/options.css) */
    & :deep(.date-button) {
      background-color: var(--overdue-bg);
      color: var(--overdue-fg);
    }
  }
}

.reactivate {
  align-self: center;
  min-block-size: 2.25rem;
  margin-inline-end: var(--space-1);
  padding-inline: var(--space-3);
  border: 0;
  border-radius: var(--radius-control);
  background: transparent;
  color: var(--color-accent-text);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);

  &:hover {
    background-color: var(--color-surface);
  }
}
</style>
