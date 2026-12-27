<script setup lang="ts">
/**
 * Búsqueda en todas las tareas (también hechas y archivadas) por título y notas,
 * con filtros por estado y proyecto y orden configurable. El estado vive en la
 * URL para conservarse al volver atrás o recargar.
 */
import { computed, nextTick, onMounted, ref, useTemplateRef, watch } from 'vue'
import { type LocationQueryRaw, useRoute, useRouter } from 'vue-router'
import {
  filterTasks,
  SORT_ORDERS,
  type SortOrder,
  sortTasks,
  STATUS_FILTERS,
  type StatusFilter,
} from '@/domain'
import { projectRepository, taskRepository, useLiveQuery } from '@/data'
import AppIcon from '@/shared/components/AppIcon.vue'
import LineField from '@/shared/components/LineField.vue'
import PageView from '@/shared/components/PageView.vue'
import SelectMenu from '@/shared/components/SelectMenu.vue'
import ProjectMenu from '@/features/projects/ProjectMenu.vue'
import { SORT_ORDER_LABELS, STATUS_FILTER_LABELS } from '@/shared/labels'
import TaskList from '@/features/tasks/TaskList.vue'

/** Valores de los filtros en la URL, en español como el resto de direcciones. */
const STATUS_PARAMS: Record<StatusFilter, string | undefined> = {
  all: undefined,
  pending: 'pendientes',
  in_progress: 'en-curso',
  completed: 'hechas',
  archived: 'archivadas',
}
const ORDER_PARAMS: Record<SortOrder, string | undefined> = {
  due: undefined,
  priority: 'prioridad',
  recent: 'recientes',
}
const NO_PROJECT = 'sin-proyecto'
const ANY_PROJECT = ''

const route = useRoute()
const router = useRouter()
const field = useTemplateRef<InstanceType<typeof LineField>>('field')

const { data: tasks, loading } = useLiveQuery(() => taskRepository.all(), [])
const { data: projects } = useLiveQuery(() => projectRepository.all(), [])

const param = (name: string) => {
  const value = route.query[name]
  return typeof value === 'string' ? value : undefined
}

function setParam(name: string, value: string | undefined) {
  const query: LocationQueryRaw = { ...route.query, [name]: value || undefined }
  router.replace({ query })
}

// El texto se edita en local para no depender de la navegación en cada tecla.
const query = ref(param('q') ?? '')
watch(query, (value) => {
  if (value !== (param('q') ?? '')) setParam('q', value)
})
watch(
  () => param('q') ?? '',
  (value) => {
    if (value !== query.value) query.value = value
  },
)

const status = computed<StatusFilter>({
  get: () => STATUS_FILTERS.find((s) => STATUS_PARAMS[s] === param('estado')) ?? 'all',
  set: (value) => setParam('estado', STATUS_PARAMS[value]),
})

const order = computed<SortOrder>({
  get: () => SORT_ORDERS.find((o) => ORDER_PARAMS[o] === param('orden')) ?? 'due',
  set: (value) => setParam('orden', ORDER_PARAMS[value]),
})

/** Valor del selector: '' = todos, 'sin-proyecto' o el id de un proyecto. */
const statusOptions = STATUS_FILTERS.map((s) => ({ value: s, label: STATUS_FILTER_LABELS[s] }))
const orderOptions = SORT_ORDERS.map((o) => ({ value: o, label: SORT_ORDER_LABELS[o] }))

const project = computed<string>({
  get: () => param('proyecto') ?? ANY_PROJECT,
  set: (value) => setParam('proyecto', value),
})

const hasCriteria = computed(
  () => query.value.trim() !== '' || status.value !== 'all' || project.value !== ANY_PROJECT,
)

const results = computed(() => {
  if (!hasCriteria.value) return []
  const projectId =
    project.value === ANY_PROJECT ? undefined : project.value === NO_PROJECT ? null : project.value
  const matches = filterTasks(tasks.value, { query: query.value, status: status.value, projectId })
  return sortTasks(matches, order.value)
})

const resultsLabel = computed(() =>
  results.value.length === 1 ? '1 resultado' : `${results.value.length} resultados`,
)

function clearQuery() {
  query.value = ''
  field.value?.focus()
}

function clearAll() {
  query.value = ''
  router.replace({ query: {} })
  field.value?.focus()
}

/** Enter en el teclado táctil: oculta el teclado para ver los resultados. */
function onSubmit() {
  ;(document.activeElement as HTMLElement | null)?.blur()
}

onMounted(async () => {
  // Al volver a una búsqueda con filtros no se abre el teclado sin necesidad.
  if (Object.keys(route.query).length) return
  // Después de que el layout mueva el foco al contenido al cambiar de sección.
  await nextTick()
  field.value?.focus()
})
</script>

<template>
  <PageView title="Buscar">
    <div class="criteria card">
      <form class="search" role="search" @submit.prevent="onSubmit">
        <label for="search-query" class="visually-hidden">Buscar tareas</label>
        <AppIcon name="search" class="search-icon" />
        <LineField
          id="search-query"
          ref="field"
          v-model="query"
          class="input search-input"
          placeholder="Buscar tareas"
          enterkeyhint="search"
        />
        <button
          v-if="query"
          type="button"
          class="clear"
          aria-label="Borrar búsqueda"
          @click="clearQuery"
        >
          <AppIcon name="close" />
        </button>
      </form>

      <div class="filters">
        <div class="field">
          <label for="search-status">Estado</label>
          <SelectMenu id="search-status" v-model="status" :options="statusOptions" label="Estado" />
        </div>
        <div class="field">
          <label for="search-project">Proyecto</label>
          <ProjectMenu
            id="search-project"
            variant="field"
            :model-value="project"
            :projects="projects"
            :none-value="NO_PROJECT"
            :any-option="{ value: ANY_PROJECT, label: 'Todos' }"
            @update:model-value="project = $event ?? ANY_PROJECT"
          />
        </div>
        <div class="field">
          <label for="search-order">Orden</label>
          <SelectMenu id="search-order" v-model="order" :options="orderOptions" label="Orden" />
        </div>
      </div>
    </div>

    <p class="visually-hidden" role="status">{{ hasCriteria && !loading ? resultsLabel : '' }}</p>

    <template v-if="!loading">
      <div v-if="!hasCriteria" class="empty-state">
        <p class="empty-title">Encuentra cualquier tarea</p>
        <p>Escribe parte del título o de las notas, o elige un estado o un proyecto.</p>
      </div>
      <TaskList v-else-if="results.length" title="Resultados" :tasks="results" :projects="projects" />
      <div v-else class="empty-state card">
        <p class="empty-title">No hay tareas que coincidan</p>
        <p>Prueba con otras palabras o quita algún filtro.</p>
        <button type="button" class="btn" @click="clearAll">Quitar filtros</button>
      </div>
    </template>
  </PageView>
</template>

<style scoped>
.criteria {
  display: grid;
  gap: var(--space-4);
  /* Más aire que una lista: los campos llevan su propio contorno */
  padding: calc(var(--space-4) + var(--space-2));
}

.search {
  position: relative;
}

.search-icon {
  position: absolute;
  inset-block-start: calc((var(--control-height) - 1.25em) / 2);
  inset-inline-start: var(--space-4);
  color: var(--color-text-muted);
  pointer-events: none;
}

.search-input {
  padding-inline: calc(var(--space-4) + 1.25em + var(--space-2));
}

.clear {
  position: absolute;
  inset-block-start: 0;
  inset-inline-end: 0;
  display: grid;
  place-items: center;
  inline-size: var(--tap-target-min);
  block-size: var(--control-height);
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: transparent;
  color: var(--color-text-muted);

  &:hover {
    color: var(--color-text);
  }
}

/* Siempre en una línea */
.filters {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-3);

  & .field {
    grid-template-columns: minmax(0, 1fr);
    min-inline-size: 0;
  }
}

/* En móvil, estado y orden miden lo que su texto y el proyecto recorta su nombre */
@media (width < 48rem) {
  .criteria {
    padding: var(--space-4);
  }

  .filters {
    grid-template-columns: minmax(0, auto) minmax(5rem, 1fr) minmax(0, auto);
    gap: var(--space-2);

    & .field :deep(.select-button) {
      gap: var(--space-1);
      padding-inline: var(--space-3) var(--space-2);
      font-size: var(--font-size-sm);
    }
  }
}
</style>
