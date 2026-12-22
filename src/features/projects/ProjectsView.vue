<script setup lang="ts">
import { computed, ref } from 'vue'
import { isActive, type Project } from '@/domain'
import { projectRepository, taskRepository, useLiveQuery } from '@/data'
import AppDrawer from '@/shared/components/AppDrawer.vue'
import AppIcon from '@/shared/components/AppIcon.vue'
import PageView from '@/shared/components/PageView.vue'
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
          <ProjectIcon :icon="project.icon" tile size="lg" />
          <span class="text">
            <span class="name">{{ project.name }}</span>
            <span v-if="project.description" class="description">{{ project.description }}</span>
            <span class="count">{{ countLabel(activeCounts.get(project.id) ?? 0) }}</span>
          </span>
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
      :title="addingTo ? `Nueva tarea en ${addingTo.name}` : 'Nueva tarea'"
      @request-close="addOpen = false"
      @closed="addOpen = false"
    >
      <TaskComposer v-if="addingTo" :key="addingTo.id" expanded :default-project-id="addingTo.id" />
    </AppDrawer>
  </PageView>
</template>

<style scoped>
.project-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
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
  transition: background-color var(--duration-fast) var(--ease-out);

  &:hover {
    background-color: var(--color-surface-hover);
  }
}

.project-card {
  color: var(--color-text);
  display: flex;
  align-items: flex-start;
  gap: var(--space-4);
  padding: var(--space-4);
  border-radius: var(--radius-lg) var(--radius-lg) var(--radius-sm) var(--radius-sm);
  text-decoration: none;
}

.text {
  display: grid;
  gap: var(--space-1);
  min-inline-size: 0;
}

.name {
  overflow-wrap: anywhere;
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-bold);
}

.description {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.count {
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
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
  font-weight: var(--font-weight-medium);
  text-align: start;

  /* Color del proyecto aclarado (mismo tono) para que el texto se lea siempre */
  color: light-dark(
    oklch(from var(--project-color, var(--color-accent-text)) max(l, 0.95) min(c, 0.08) h),
    oklch(from var(--project-color, var(--color-accent-text)) max(l, 0.82) c h)
  );

  &:first-child {
    border-end-start-radius: var(--radius-lg);
  }

  &:last-child {
    border-end-end-radius: var(--radius-lg);
  }
}
</style>
