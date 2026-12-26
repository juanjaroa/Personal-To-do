<script setup lang="ts">
/**
 * Pantalla principal: qué toca ahora, qué viene después y qué queda sin fecha.
 * Bajo la fecha, el resumen del día (spec §3.8): hechas hoy y vencidas.
 */
import { computed, nextTick, useTemplateRef } from 'vue'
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

const overdueCount = computed(() => groups.value.find((g) => g.name === 'overdue')?.tasks.length ?? 0)
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

const doneDetails = useTemplateRef<HTMLDetailsElement>('doneDetails')

/** Lleva a una parte de la vista y le pasa el foco (teclado y lectores de pantalla). */
function reveal(target: HTMLElement | null | undefined) {
  if (!target) return
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
  target.focus({ preventScroll: true })
}

function showOverdue() {
  const heading = document.querySelector<HTMLElement>('#vencidas h2')
  heading?.setAttribute('tabindex', '-1')
  reveal(heading)
}

async function showDone() {
  if (!doneDetails.value) return
  doneDetails.value.open = true
  await nextTick()
  reveal(doneDetails.value.querySelector('summary'))
}
</script>

<template>
  <PageView title="Hoy" :subtitle="capitalize(formatLongDay(today))">
    <template v-if="!loading && (doneToday.length || overdueCount)" #after-subtitle>
      <p class="day-summary">
        <button v-if="doneToday.length" type="button" class="summary-link" @click="showDone">
          {{ plural(doneToday.length, 'hecha hoy', 'hechas hoy') }}
        </button>
        <span v-if="doneToday.length && overdueCount" aria-hidden="true">·</span>
        <button v-if="overdueCount" type="button" class="summary-link overdue" @click="showOverdue">
          {{ plural(overdueCount, 'vencida', 'vencidas') }}
        </button>
      </p>
    </template>
    <TaskComposer class="desktop-only" />

    <template v-if="!loading">
      <TaskList
        v-for="group in groups"
        :key="group.name"
        :title="DUE_GROUP_LABELS[group.name]"
        :tasks="group.tasks"
        :projects="projects"
        :id="group.name === 'overdue' ? 'vencidas' : undefined"
        :tone="group.name === 'overdue' ? 'danger' : 'default'"
      />

      <div v-if="!groups.length" class="empty-state">
        <p class="empty-title">{{ doneToday.length ? 'Todo hecho' : 'No tienes tareas pendientes' }}</p>
        <p>Añade lo que tengas en mente. Basta con escribirlo; la fecha puede esperar.</p>
      </div>

      <details v-if="doneToday.length" ref="doneDetails" class="done card">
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
.day-summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

/* Cifras que llevan a su lista: texto, no botones con fondo */
.summary-link {
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-text);
  font: inherit;
  font-weight: var(--font-weight-medium);
  text-decoration: underline;
  text-decoration-color: color-mix(in oklch, currentColor 35%, transparent);
  text-underline-offset: 0.2em;
  cursor: pointer;

  &:hover {
    text-decoration-color: currentColor;
  }

  &.overdue {
    color: var(--color-danger);
  }

  /* En pantallas táctiles, área suficiente para el dedo */
  @media (pointer: coarse) {
    min-block-size: var(--tap-target-min);
  }
}

/* El título ya mide lo que un área táctil: plegada, la tarjeta queda baja */
.done {
  padding-block: var(--space-1);
}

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
