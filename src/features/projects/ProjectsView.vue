<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { isActive, type Project } from '@/domain'
import { projectRepository, taskRepository, useLiveQuery } from '@/data'
import AppDrawer from '@/shared/components/AppDrawer.vue'
import AppIcon from '@/shared/components/AppIcon.vue'
import PageView from '@/shared/components/PageView.vue'
import ComposerTitle from '@/features/composer/ComposerTitle.vue'
import TaskComposer from '@/features/composer/TaskComposer.vue'
import { useTaskDraft } from '@/features/composer/useTaskDraft'
import ProjectFormDrawer from './ProjectFormDrawer.vue'
import ProjectIcon from './ProjectIcon.vue'
import { projectColorAttrs } from './projectColors'

const { data: projects, loading } = useLiveQuery(() => projectRepository.all(), [])
const { data: tasks } = useLiveQuery(() => taskRepository.all(), [])

/** Formulario de proyecto: `editing` es null para crear uno nuevo. */
const formOpen = ref(false)
const editing = ref<Project | null>(null)
/** Proyecto al que se añade una tarea desde su tarjeta. */
const addingTo = ref<Project | null>(null)
const addOpen = ref(false)
const { draft } = useTaskDraft()

/** Tareas activas por proyecto. */
const activeCounts = computed(() => {
  const counts = new Map<string, number>()
  for (const task of tasks.value) {
    if (task.projectId && isActive(task)) {
      counts.set(task.projectId, (counts.get(task.projectId) ?? 0) + 1)
    }
  }
  return counts
})

function countLabel(count: number) {
  if (count === 0) return 'Sin tareas pendientes'
  return count === 1 ? '1 tarea pendiente' : `${count} tareas pendientes`
}

function openForm(project: Project | null) {
  editing.value = project
  formOpen.value = true
}

function openAdd(project: Project) {
  // Elegido a propósito desde la tarjeta: sustituye al proyecto del borrador
  draft.projectId = project.id
  addingTo.value = project
  addOpen.value = true
}

/** Sin título no hay tarea a medias: el proyecto no debe aparecer en la siguiente. */
function closeAdd() {
  if (!addOpen.value) return
  addOpen.value = false
  if (!draft.title.trim()) draft.projectId = undefined
}

// Con «atrás» se sale de la pantalla sin pasar por el cierre del panel
onBeforeUnmount(closeAdd)
</script>

<template>
  <PageView title="Proyectos">
    <template #actions>
      <button type="button" class="btn" @click="openForm(null)">
        <AppIcon name="plus" />
        Nuevo proyecto
      </button>
    </template>

    <ul v-if="projects.length" role="list" class="project-grid">
      <li
        v-for="project in projects"
        :key="project.id"
        class="project"
        v-bind="projectColorAttrs(project.color)"
      >
        <RouterLink :to="{ name: 'project', params: { id: project.id } }" class="project-card">
          <ProjectIcon :icon="project.icon" tile size="md" />
          <span class="name" :title="project.name">{{ project.name }}</span>
          <span class="count">{{ countLabel(activeCounts.get(project.id) ?? 0) }}</span>
          <span class="description">{{ project.description }}</span>
        </RouterLink>
        <div class="actions">
          <button type="button" class="action" @click="openAdd(project)">
            <AppIcon name="plus" />
            Añadir tarea<span class="visually-hidden"> a {{ project.name }}</span>
          </button>
          <button type="button" class="action" @click="openForm(project)">
            <AppIcon name="edit" />
            Editar<span class="visually-hidden"> {{ project.name }}</span>
          </button>
        </div>
      </li>
    </ul>
    <div v-else-if="!loading" class="empty-state">
      <p class="empty-title">Aún no tienes proyectos</p>
      <p>Crea uno para reunir tareas relacionadas: una mudanza, un viaje, un curso…</p>
    </div>

    <ProjectFormDrawer :open="formOpen" :project="editing" @close="formOpen = false" />
    <AppDrawer
      :open="addOpen"
      title="Nueva tarea"
      @request-close="closeAdd"
      @closed="closeAdd"
    >
      <template #title><ComposerTitle :default-project-id="addingTo?.id" /></template>
      <TaskComposer v-if="addingTo" :key="addingTo.id" expanded :default-project-id="addingTo.id" />
    </AppDrawer>
  </PageView>
</template>

<style scoped>
.project-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(18rem, 100%), 1fr));
  gap: var(--space-4);
}

/* Tarjeta principal y, debajo, dos acciones separadas por un hueco */
.project {
  display: grid;
  grid-template-rows: 1fr auto;
  gap: var(--space-1);
}

.project-card,
.action {
  background-color: var(--color-surface);
  box-shadow: inset 0 0 0 1px var(--glass-edge);
  transition: background-color var(--duration-fast) var(--ease-out);

  &:hover {
    background-color: var(--color-surface-hover);
  }
}

/*
 * Altura fija para que todas las tarjetas midan lo mismo: icono a la izquierda
 * con nombre (una línea) y pendientes alineados a él; debajo, la descripción a
 * todo el ancho con su espacio reservado aunque esté vacía.
 */
.project-card {
  --description-lines: 2;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  grid-template-rows: auto auto auto;
  column-gap: var(--space-3);
  row-gap: 0;
  align-items: center;
  padding: var(--space-4);
  border-radius: var(--radius-lg) var(--radius-lg) var(--radius-sm) var(--radius-sm);
  color: var(--color-text);
  text-decoration: none;

  & .project-icon {
    grid-row: 1 / 3;
  }
}

.name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  align-self: end;
  /*
   * En claro, el color del icono del mosaico (oscurecido, --project-tile-ink-l);
   * en oscuro, el color que se ve en el mosaico (luminosidad 0,76 o más, como
   * en ProjectIcon.vue).
   */
  color: light-dark(
    oklch(from var(--project-color, var(--color-heading)) var(--project-tile-ink-l) c h),
    oklch(from var(--project-color, var(--color-heading)) max(l, 0.76) c h)
  );
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-bold);
  line-height: var(--line-height-tight);
}

.count {
  align-self: start;
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
}

.description {
  display: -webkit-box;
  grid-column: 1 / -1;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: var(--description-lines);
  line-clamp: var(--description-lines);
  block-size: calc(var(--description-lines) * 1lh);
  margin-block-start: var(--space-3);
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  line-height: var(--line-height);
}

.actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-1);
}

.action {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-block-size: var(--control-height);
  padding-inline: var(--space-4);
  border: 0;
  border-radius: var(--radius-sm);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-bold);
  text-align: start;

  /* Icono con trazo más grueso, a juego con el texto en negrita */
  & .icon {
    stroke-width: 2.75;
  }

  /* Como el título: en claro, el tono del icono; en oscuro, el del mosaico */
  color: light-dark(
    oklch(from var(--project-color, var(--color-accent-text)) var(--project-tile-ink-l) c h),
    oklch(from var(--project-color, var(--color-accent-text)) max(l, 0.76) c h)
  );

  &:first-child {
    border-end-start-radius: var(--radius-lg);
  }

  &:last-child {
    border-end-end-radius: var(--radius-lg);
  }
}
</style>
