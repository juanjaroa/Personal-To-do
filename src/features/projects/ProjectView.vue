<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { DUE_GROUPS, groupByDue, type ProjectDeletionMode } from '@/domain'
import { projectRepository, taskRepository, useLiveQuery } from '@/data'
import PageView from '@/shared/components/PageView.vue'
import { useToast } from '@/shared/composables/useToast'
import { useToday } from '@/shared/composables/useToday'
import { DUE_GROUP_LABELS } from '@/shared/labels'
import TaskComposer from '@/features/composer/TaskComposer.vue'
import TaskList from '@/features/tasks/TaskList.vue'
import ProjectDeleteDialog from './ProjectDeleteDialog.vue'
import ProjectFormDrawer from './ProjectFormDrawer.vue'
import ProjectIcon from './ProjectIcon.vue'
import { projectColorAttrs } from './projectColors'

const props = defineProps<{ id: string }>()

const router = useRouter()
const toast = useToast()
const today = useToday()

const { data: project, loading } = useLiveQuery(
  () => projectRepository.get(props.id),
  undefined,
  () => props.id,
)
const { data: tasks, loading: loadingTasks } = useLiveQuery(
  () => taskRepository.byProject(props.id),
  [],
  () => props.id,
)
const { data: projects } = useLiveQuery(() => projectRepository.all(), [])

const formOpen = ref(false)
const deleteOpen = ref(false)

const groups = computed(() => {
  const byDue = groupByDue(tasks.value, today.value)
  return DUE_GROUPS.map((name) => ({ name, tasks: byDue[name] })).filter((g) => g.tasks.length)
})
const completedCount = computed(() => tasks.value.filter((t) => t.status === 'completed').length)

async function remove(mode: ProjectDeletionMode) {
  const current = project.value
  if (!current) return
  try {
    await projectRepository.remove(current.id, mode)
    deleteOpen.value = false
    toast.show(`Proyecto «${current.name}» eliminado`)
    router.push({ name: 'projects' })
  } catch {
    toast.show('No se pudo eliminar el proyecto', 'error')
  }
}
</script>

<template>
  <PageView
    v-if="project"
    class="project-page"
    :title="project.name"
    v-bind="projectColorAttrs(project.color)"
  >
    <template #title-icon>
      <ProjectIcon :icon="project.icon" tile size="md" />
    </template>
    <template #before-title>
      <RouterLink :to="{ name: 'projects' }" class="back">
        <span aria-hidden="true">←</span> Proyectos
      </RouterLink>
    </template>
    <template #actions>
      <div class="button-row">
        <button type="button" class="btn btn-quiet" @click="formOpen = true">Editar</button>
        <button type="button" class="btn btn-quiet btn-danger" @click="deleteOpen = true">
          Eliminar
        </button>
      </div>
    </template>

    <p v-if="project.description" class="description">{{ project.description }}</p>

    <TaskComposer class="desktop-only" :default-project-id="project.id" />

    <template v-if="!loadingTasks">
      <TaskList
        v-for="group in groups"
        :key="group.name"
        :title="DUE_GROUP_LABELS[group.name]"
        :tasks="group.tasks"
        :projects="projects"
        :tone="group.name === 'overdue' ? 'danger' : 'default'"
        hide-project
      />
      <div v-if="!groups.length" class="empty-state">
        <p class="empty-title">No queda nada pendiente en este proyecto</p>
        <p>Las tareas que añadas desde aquí se asignan a él automáticamente.</p>
      </div>
      <p v-if="completedCount" class="completed-count">
        {{ completedCount === 1 ? '1 tarea hecha' : `${completedCount} tareas hechas` }} en este
        proyecto.
      </p>
    </template>

    <ProjectFormDrawer :open="formOpen" :project="project" @close="formOpen = false" />
    <ProjectDeleteDialog
      :open="deleteOpen"
      :project="project"
      :task-count="tasks.length"
      @cancel="deleteOpen = false"
      @confirm="remove"
    />
  </PageView>

  <PageView v-else-if="!loading" title="Proyecto no encontrado">
    <template #before-title>
      <RouterLink :to="{ name: 'projects' }" class="back">
        <span aria-hidden="true">←</span> Proyectos
      </RouterLink>
    </template>
    <p class="description">Este proyecto no existe o se ha eliminado.</p>
  </PageView>
</template>

<style scoped>
/* Mosaico de la cabecera mayor que en las tarjetas: 60 px (el mosaico mide 2,2em) */
.project-page :deep(.title-row .project-icon) {
  font-size: calc(3.75rem / 2.2);
}

/* Título del proyecto más contenido que el de las secciones: 24 px en móvil, 28 en escritorio */
.project-page :deep(#page-title) {
  /*
   * En claro, el color del icono del mosaico (oscurecido, --project-tile-ink-l);
   * en oscuro, el color que se ve en el mosaico (luminosidad 0,76 o más, como
   * en ProjectIcon.vue).
   */
  color: light-dark(
    oklch(from var(--project-color, var(--color-heading)) var(--project-tile-ink-l) c h),
    oklch(from var(--project-color, var(--color-heading)) max(l, 0.76) c h)
  );
  font-size: 1.5rem;
  line-height: 1;
  letter-spacing: -0.01em;

  @media (width >= 48rem) {
    font-size: 1.75rem;
  }
}

.back {
  justify-self: start;
  font-size: var(--font-size-sm);
}

.description {
  color: var(--color-text-muted);
  white-space: pre-line;
}

.completed-count {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
</style>
