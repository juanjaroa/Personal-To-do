<script setup lang="ts">
/**
 * Vista previa en miniatura del tema en un modo (claro u oscuro) concreto. Usa los componentes reales con datos de ejemplo que nunca se
 * guardan; es `inert`, así que no se puede interactuar con ella.
 */
import { nextTick, onMounted, ref, useTemplateRef } from 'vue'
import { addDays, createProject, createTask, toDateKey } from '@/domain'
import { backgroundBehind, contrastRatio, resolveColor } from '@/shared/contrast'
import { PROJECT_COLORS, projectColorAttrs } from '@/features/projects/projectColors'
import ProjectIcon from '@/features/projects/ProjectIcon.vue'
import TaskList from '@/features/tasks/TaskList.vue'

const props = defineProps<{
  scheme: 'light' | 'dark'
  /** Variante del tema oscuro (solo desarrollo, src/dev/darkVariants.css) */
  variant?: string
}>()

const today = toDateKey(new Date())
const color = (key: string) => PROJECT_COLORS.find((c) => c.key === key)!.value
const projects = [
  createProject({ name: 'Trabajo', color: color('azul'), icon: 'trabajo' }),
  createProject({ name: 'Casa', color: color('violeta'), icon: 'herramientas' }),
  createProject({ name: 'Salud', color: color('rosa'), icon: 'salud' }),
  createProject({ name: 'Compras', color: color('naranja'), icon: 'dinero' }),
]
const [work, home, health, shopping] = projects
const overdue = [
  createTask({ title: 'Pagar el recibo de la luz', dueDate: addDays(today, -1), priority: 'high', projectId: home!.id }),
]
const upcoming = [
  createTask({ title: 'Preparar la presentación', status: 'in_progress', dueDate: today, priority: 'critical', projectId: work!.id }),
  createTask({ title: 'Pedir cita con el dentista', dueDate: addDays(today, 2), priority: 'medium', projectId: health!.id }),
  createTask({ title: 'Lista de la compra', dueDate: addDays(today, 4), priority: 'low', projectId: shopping!.id }),
]
const done = [createTask({ title: 'Comprar pan', status: 'completed', projectId: shopping!.id })]

const root = useTemplateRef<HTMLElement>('root')
const checks = ref<{ label: string; ratio: number }[]>([])

/** Mide el contraste real del texto sobre lo que tiene detrás. */
function measure() {
  const el = root.value
  if (!el) return
  const textOn = (label: string, selector: string) => {
    const target = el.querySelector<HTMLElement>(selector)
    const fg = target && resolveColor(getComputedStyle(target).color)
    return target && fg ? { label, ratio: contrastRatio(fg, backgroundBehind(target)) } : null
  }
  checks.value = [
    textOn('Texto', '.probe-text'),
    textOn('Secundario', '.probe-muted'),
    textOn('Botón', '.probe-button'),
    textOn('Campo', '.probe-field'),
    textOn('Añadir', '.probe-add'),
    textOn('Vencida', '.date.overdue .date-label'),
    textOn('Crítica', '.priority[data-priority="critical"]'),
    textOn('Alta', '.priority[data-priority="high"]'),
    textOn('Media', '.priority[data-priority="medium"]'),
    textOn('Baja', '.priority[data-priority="low"]'),
    textOn('Proyecto', '.row .project'),
    textOn('Acción', '.card .action'),
  ].filter((c): c is { label: string; ratio: number } => !!c)
}

onMounted(async () => {
  await nextTick()
  measure()
})
</script>

<template>
  <div class="preview-wrap">
    <div
      ref="root"
      class="preview"
      :style="{ colorScheme: props.scheme }"
      :data-dark-variant="variant"
      inert
    >
      <p class="title probe-text">Hoy</p>
      <p class="subtitle probe-muted">Martes, 22 de diciembre</p>
      <div class="composer">
        <span class="placeholder probe-field">¿Qué tienes que hacer?</span>
        <span class="add probe-add">+ Añadir</span>
      </div>

      <TaskList title="Vencidas" tone="danger" :tasks="overdue" :projects="projects" />
      <TaskList title="Próximas" :tasks="upcoming" :projects="projects" />
      <TaskList title="Hechas" :tasks="done" :projects="projects" />

      <ul class="cards" role="list">
        <li
          v-for="project in projects.slice(0, 2)"
          :key="project.id"
          class="card"
          v-bind="projectColorAttrs(project.color)"
        >
          <span class="card-top">
            <ProjectIcon :icon="project.icon" tile size="md" />
            <span class="card-name">{{ project.name }}</span>
          </span>
          <span class="action">+ Añadir tarea</span>
        </li>
      </ul>

      <ul class="swatches" role="list" aria-hidden="true">
        <li v-for="c in PROJECT_COLORS" :key="c.key" :data-project-color="c.key"></li>
      </ul>

      <div class="controls">
        <span class="input select">Todas ▾</span>
        <span class="btn btn-primary probe-button">Guardar</span>
        <span class="btn">Editar</span>
        <span class="link">Ver proyecto</span>
      </div>
    </div>

    <ul
      class="checks"
      role="list"
      :aria-label="`Contraste en modo ${scheme === 'light' ? 'claro' : 'oscuro'}`"
    >
      <li v-for="check in checks" :key="check.label" :data-ok="check.ratio >= 4.5 || undefined">
        {{ check.label }} {{ check.ratio.toFixed(2) }}
        <span>{{ check.ratio >= 4.5 ? '✓' : '✗' }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.preview-wrap {
  display: grid;
  gap: var(--space-2);
  min-inline-size: 0;
}

.preview {
  display: grid;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background-color: var(--color-bg);
  color: var(--color-text);
  font-size: var(--font-size-sm);
}

.title {
  color: var(--color-heading);
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-bold);
}

.subtitle {
  margin-block-start: calc(-1 * var(--space-3));
  color: var(--color-text-muted);
}

/* Imita el composer: campo y botón como dos bloques unidos */
.composer {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: var(--space-1);

  & > span {
    padding: var(--space-3) var(--space-4);
    background-color: var(--color-field);
  }
}

.placeholder {
  border-radius: var(--radius-lg) var(--radius-sm) var(--radius-sm) var(--radius-lg);
  color: var(--color-text-muted);
}

.add {
  border-radius: var(--radius-sm) var(--radius-lg) var(--radius-lg) var(--radius-sm);
  color: var(--color-accent-text);
  font-weight: var(--font-weight-bold);
}

/* Imita las tarjetas de la vista Proyectos con las mismas variables */
.cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-2);
}

.card {
  display: grid;
  gap: var(--space-1);
  padding: var(--space-3);
  border-radius: var(--radius-lg);
  background-color: var(--color-surface);
}

.card-top {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.card-name {
  color: var(--color-heading);
  font-weight: var(--font-weight-bold);
}

.action {
  color: light-dark(
    oklch(from var(--project-color) var(--project-ink-light-l) var(--project-ink-light-c) h),
    oklch(from var(--project-color) max(l, 0.85) c h)
  );
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
}

.swatches {
  display: flex;
  gap: var(--space-1);

  & li {
    flex: 1;
    block-size: 1rem;
    border-radius: var(--radius-full);
    background-color: var(--project-color);
  }
}

.controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.select {
  display: inline-flex;
  align-items: center;
  inline-size: auto;
}

.link {
  color: var(--color-accent-text);
  text-decoration: underline;
}

.checks {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1) var(--space-3);
  color: var(--color-danger);
  font-size: var(--font-size-xs);

  & li[data-ok] {
    color: var(--color-text-muted);
  }
}
</style>
