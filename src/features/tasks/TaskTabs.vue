<script setup lang="ts">
/**
 * Tareas activas por fecha en una tarjeta con pestañas: Hoy (con las vencidas
 * delante), Próximas y Sin fecha. Las tres se ven siempre, aunque estén vacías.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, useTemplateRef, watch } from 'vue'
import { type DueGroup, groupByDue, type Project, type Task } from '@/domain'
import { useToday } from '@/shared/composables/useToday'
import { DUE_GROUP_LABELS } from '@/shared/labels'
import { lastAddedTask } from '@/features/composer/useTaskDraft'
import TaskList from './TaskList.vue'

type TabName = Exclude<DueGroup, 'overdue'>

const props = defineProps<{
  tasks: readonly Task[]
  projects: readonly Project[]
  hideProject?: boolean
  /** Empieza en la primera pestaña con tareas, en lugar de en Hoy. */
  startWithTasks?: boolean
}>()

defineSlots<{
  /** Qué mostrar cuando no queda ninguna tarea activa en ninguna pestaña. */
  empty(): unknown
}>()

const TABS: { name: TabName; groups: DueGroup[]; empty: string; hint: string }[] = [
  {
    name: 'today',
    groups: ['overdue', 'today'],
    empty: 'Nada para hoy',
    hint: 'Puedes adelantar algo de las otras pestañas.',
  },
  {
    name: 'upcoming',
    groups: ['upcoming'],
    empty: 'Nada próximo',
    hint: 'Aquí verás las tareas con fecha de mañana en adelante.',
  },
  {
    name: 'undated',
    groups: ['undated'],
    empty: 'Nada sin fecha',
    hint: 'Aquí verás las tareas que añadas sin fecha.',
  },
]

const id = useId()
const today = useToday()
const root = useTemplateRef<HTMLElement>('root')

const tabs = computed(() => {
  const byDue = groupByDue(props.tasks, today.value)
  return TABS.map((tab) => {
    const groups = tab.groups
      .map((name) => ({ name, tasks: byDue[name] }))
      .filter((g) => g.tasks.length)
    return { ...tab, groups, count: groups.reduce((sum, g) => sum + g.tasks.length, 0) }
  })
})
const isEmpty = computed(() => tabs.value.every((t) => !t.count))

const selected = ref<TabName>(
  (props.startWithTasks && tabs.value.find((t) => t.count)?.name) || 'today',
)
const selectedIndex = computed(() => TABS.findIndex((t) => t.name === selected.value))
const current = computed(() => tabs.value[selectedIndex.value]!)

// Una tarea recién añadida puede caer en otra pestaña: se muestra esa, para que
// no parezca que se ha perdido. Espera a que la tarea llegue a la lista.
const addedId = ref<string | null>(null)
watch(lastAddedTask, (task) => (addedId.value = task?.id ?? null))
watch([addedId, tabs], () => {
  if (!addedId.value) return
  const tab = tabs.value.find((t) =>
    t.groups.some((g) => g.tasks.some((task) => task.id === addedId.value)),
  )
  if (!tab) return
  selected.value = tab.name
  addedId.value = null
})

// Si la fila con el foco se va a otra pestaña (al cambiar su fecha), el foco
// pasa a la pestaña actual en lugar de perderse.
watch(tabs, async () => {
  const hadFocus = root.value?.contains(document.activeElement)
  await nextTick()
  if (hadFocus && document.activeElement === document.body) focusTab()
})

function focusTab() {
  root.value?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus()
}

/** Teclado: flechas, Inicio y Fin cambian de pestaña. */
async function onKeydown(event: KeyboardEvent) {
  const last = TABS.length - 1
  const index = selectedIndex.value
  const target = {
    ArrowRight: index === last ? 0 : index + 1,
    ArrowLeft: index === 0 ? last : index - 1,
    Home: 0,
    End: last,
  }[event.key]
  if (target === undefined) return
  event.preventDefault()
  selected.value = TABS[target]!.name
  await nextTick()
  focusTab()
}

/*
 * Contorno de la pestaña activa: recorre la base de la barra y sube por los lados
 * de la pestaña hasta el borde de la tarjeta, que hace de línea superior. Lo que
 * queda fuera se oscurece; la pestaña y el panel comparten el cristal de la
 * tarjeta, sin juntas. En los extremos, el borde de la tarjeta hace también de lado.
 */
const strip = useTemplateRef<HTMLElement>('strip')
const outline = ref({ line: '', shade: '' })
const RADIUS = 10
const FOOT = 8

function drawOutline() {
  const bar = strip.value
  const tab = bar?.querySelector<HTMLElement>('[aria-selected="true"]')
  if (!bar || !tab) return
  // Medio píxel: el trazo de 1 px cae sobre píxeles enteros
  const left = Math.round(tab.offsetLeft) + 0.5
  const right = Math.round(tab.offsetLeft + tab.offsetWidth) - 0.5
  const top = 0.5
  const base = bar.offsetHeight - 0.5
  const foot = `${FOOT} ${FOOT} 0 0 0`
  const corner = `${RADIUS} ${RADIUS} 0 0 1`
  const leftSide = tab.previousElementSibling?.matches('[role="tab"]')
    ? `M0 ${base}H${left - FOOT}A${foot} ${left} ${base - FOOT}` +
      `V${top + RADIUS}A${corner} ${left + RADIUS} ${top}`
    : ''
  const rightSide = tab.nextElementSibling
    ? `M${right - RADIUS} ${top}A${corner} ${right} ${top + RADIUS}` +
      `V${base - FOOT}A${foot} ${right + FOOT} ${base}H${bar.offsetWidth}`
    : ''
  outline.value = {
    line: leftSide + rightSide,
    shade: (leftSide && `${leftSide}V0H0Z`) + (rightSide && `${rightSide}V0H${right - RADIUS}Z`),
  }
}

const stripSize = new ResizeObserver(drawOutline)
onMounted(() => {
  drawOutline()
  if (strip.value) stripSize.observe(strip.value)
})
onBeforeUnmount(() => stripSize.disconnect())
watch(selected, drawOutline, { flush: 'post' })

defineExpose({ select: (name: TabName) => (selected.value = name) })
</script>

<template>
  <div ref="root" class="task-tabs card">
    <div
      ref="strip"
      class="strip"
      role="tablist"
      aria-label="Tareas por fecha"
      @keydown="onKeydown"
    >
      <svg class="outline" aria-hidden="true">
        <path class="shade" :d="outline.shade" />
        <path class="line" :d="outline.line" />
      </svg>
      <button
        v-for="tab in tabs"
        :id="`${id}-${tab.name}`"
        :key="tab.name"
        type="button"
        role="tab"
        class="tab"
        :aria-selected="tab.name === selected"
        :tabindex="tab.name === selected ? 0 : -1"
        @click="selected = tab.name"
      >
        <span class="label">{{ DUE_GROUP_LABELS[tab.name] }}</span>
        <span class="count">
          {{ tab.count }}
          <span class="visually-hidden">{{ tab.count === 1 ? 'tarea' : 'tareas' }}</span>
        </span>
      </button>
    </div>

    <div
      class="panel"
      role="tabpanel"
      :aria-labelledby="`${id}-${selected}`"
      :tabindex="current.count ? undefined : 0"
    >
      <!-- Con un solo grupo que se llama como la pestaña, su título sobra -->
      <TaskList
        v-for="group in current.groups"
        :id="group.name === 'overdue' ? 'vencidas' : undefined"
        :key="group.name"
        flat
        :hide-title="current.groups.length === 1 && group.name === selected"
        :title="DUE_GROUP_LABELS[group.name]"
        :tone="group.name === 'overdue' ? 'danger' : 'default'"
        :tasks="group.tasks"
        :projects="projects"
        :hide-project="hideProject"
      />
      <div v-if="!current.count" class="empty-state">
        <slot v-if="isEmpty" name="empty" />
        <template v-else>
          <p class="empty-title">{{ current.empty }}</p>
          <p>{{ current.hint }}</p>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.task-tabs {
  overflow: clip;
  padding: 0;
}

/* Las pestañas se reparten toda la barra, sin hueco a los lados */
.strip {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.outline {
  position: absolute;
  inset: 0;
  inline-size: 100%;
  block-size: 100%;
  pointer-events: none;

  & .shade {
    fill: var(--glass-shade);
  }

  & .line {
    fill: none;
    stroke: var(--glass-edge);
  }
}

.tab {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-inline-size: 0;
  min-block-size: var(--tap-target-min);
  padding: 0 var(--space-1);
  border: 0;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  white-space: nowrap;

  &:hover {
    color: var(--color-text);
  }

  &:focus-visible {
    outline-offset: -4px;
  }

  &[aria-selected='true'] {
    color: var(--color-heading);
    font-weight: var(--font-weight-bold);
  }
}

.count {
  color: var(--color-text-muted);
  font-weight: var(--font-weight-normal);
}

.panel {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
  padding: var(--space-4) var(--card-padding) var(--space-1);

  &:focus-visible {
    outline-offset: -4px;
  }
}

@media (forced-colors: active) {
  .tab[aria-selected='true'] {
    outline: 2px solid CanvasText;
    outline-offset: -4px;
  }
}
</style>
