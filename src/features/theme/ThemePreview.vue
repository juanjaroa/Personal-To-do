<script setup lang="ts">
/**
 * Vista previa en miniatura de una propuesta de color en un modo concreto.
 * Usa los componentes reales con datos de ejemplo que nunca se guardan; es
 * `inert`, así que no se puede interactuar con ella.
 */
import { nextTick, onMounted, ref, useTemplateRef } from 'vue'
import { addDays, createProject, createTask, toDateKey } from '@/domain'
import { contrastRatio, resolveColor } from '@/shared/contrast'
import TaskList from '@/features/tasks/TaskList.vue'

const props = defineProps<{ themeId: string; scheme: 'light' | 'dark' }>()

const today = toDateKey(new Date())
const project = createProject({ name: 'Casa', color: '#7c3aed' })
const tasks = [
  createTask({ title: 'Pagar el recibo de la luz', dueDate: addDays(today, -1), priority: 'high' }),
  createTask({ title: 'Pintar la habitación', status: 'in_progress', projectId: project.id, dueDate: today }),
  createTask({ title: 'Llamar al dentista', priority: 'critical', dueDate: addDays(today, 3) }),
]
const done = [createTask({ title: 'Comprar pan', status: 'completed', projectId: project.id })]

const root = useTemplateRef<HTMLElement>('root')
const checks = ref<{ label: string; ratio: number }[]>([])

/** Mide el contraste real de los colores calculados en esta vista previa. */
function measure() {
  const el = root.value
  if (!el) return
  const color = (selector: string, prop: 'color' | 'backgroundColor') => {
    const target = el.querySelector<HTMLElement>(selector)
    return target ? resolveColor(getComputedStyle(target)[prop]) : null
  }
  const bg = resolveColor(getComputedStyle(el).backgroundColor)
  const field = color('.probe-field', 'backgroundColor')
  const pairs: [string, ReturnType<typeof resolveColor>, ReturnType<typeof resolveColor>][] = [
    ['Texto', color('.probe-text', 'color'), bg],
    ['Secundario', color('.probe-muted', 'color'), bg],
    ['Acento', color('.probe-accent', 'color'), bg],
    ['Botón', color('.probe-button', 'color'), color('.probe-button', 'backgroundColor')],
    ['Campo', color('.probe-text', 'color'), field],
    ['Vencida', color('.probe-danger', 'color'), bg],
    ['Alta', color('.priority[data-priority="high"]', 'color'), bg],
    ['Crítica', color('.priority[data-priority="critical"]', 'color'), bg],
  ]
  checks.value = pairs
    .filter((p): p is [string, NonNullable<(typeof p)[1]>, NonNullable<(typeof p)[2]>] => !!p[1] && !!p[2])
    .map(([label, fg, back]) => ({ label, ratio: contrastRatio(fg, back) }))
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
      :data-theme="props.themeId"
      :style="{ colorScheme: props.scheme }"
      inert
    >
      <p class="title probe-text">Hoy</p>
      <p class="subtitle probe-muted">Martes, 22 de diciembre</p>

      <div class="composer probe-field">
        <span class="placeholder">¿Qué tienes que hacer?</span>
        <span class="btn btn-primary probe-button">Añadir</span>
      </div>

      <TaskList title="Pendientes" :tasks="tasks" :projects="[project]" />
      <TaskList title="Hechas" :tasks="done" :projects="[project]" />

      <div class="controls">
        <span class="input select">Todas ▾</span>
        <span class="btn">Editar</span>
        <span class="link probe-accent">Ver proyecto</span>
        <span class="danger probe-danger">Vencida</span>
      </div>

      <ul class="swatches" role="list" aria-hidden="true">
        <li style="background: var(--color-bg)"></li>
        <li style="background: var(--color-surface)"></li>
        <li style="background: var(--color-field)"></li>
        <li style="background: var(--color-border-strong)"></li>
        <li style="background: var(--color-accent)"></li>
        <li style="background: var(--color-text-muted)"></li>
        <li style="background: var(--color-text)"></li>
      </ul>
    </div>

    <ul class="checks" role="list" :aria-label="`Contraste en modo ${scheme === 'light' ? 'claro' : 'oscuro'}`">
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
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-bold);
}

.subtitle {
  margin-block-start: calc(-1 * var(--space-3));
  color: var(--color-text-muted);
}

.composer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-1) var(--space-1) var(--space-4);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-full);
  background-color: var(--color-field);

  & .btn {
    border-radius: var(--radius-full);
  }
}

.placeholder {
  color: var(--color-text-muted);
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

.danger {
  color: var(--color-danger);
  font-weight: var(--font-weight-medium);
}

.swatches {
  display: flex;
  gap: var(--space-1);

  & li {
    flex: 1;
    block-size: 1.25rem;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
  }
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
