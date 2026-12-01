<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { compareDueDate, comparePriority, isActive, type ProjectDeletionMode } from '@/domain'
import { projectRepository, taskRepository, useLiveQuery } from '@/data'
import PageView from '@/shared/components/PageView.vue'
import { useToast } from '@/shared/composables/useToast'
import TaskTable from '@/features/tasks/TaskTable.vue'
import ProjectDeleteDialog from './ProjectDeleteDialog.vue'
import ProjectFormDrawer from './ProjectFormDrawer.vue'
import { PROJECT_COLORS } from './projectColors'

const props = defineProps<{ id: string }>()

const router = useRouter()
const toast = useToast()

const { data: project, loading } = useLiveQuery(
  () => projectRepository.get(props.id),
  undefined,
  () => props.id,
)
const { data: tasks } = useLiveQuery(
  () => taskRepository.byProject(props.id),
  [],
  () => props.id,
)
const { data: projects } = useLiveQuery(() => projectRepository.all(), [])

const formOpen = ref(false)
const deleteOpen = ref(false)

/** Tareas activas por prioridad y fecha límite. */
const activeTasks = computed(() =>
  tasks.value.filter(isActive).sort((a, b) => comparePriority(a, b) || compareDueDate(a, b)),
)
const completedCount = computed(() => tasks.value.filter((t) => t.status === 'completed').length)
const colorName = computed(
  () => PROJECT_COLORS.find((c) => c.value === project.value?.color)?.name,
)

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
  <PageView v-if="project" :title="project.name">
    <template #actions>
      <div class="button-row">
        <button type="button" class="btn" @click="formOpen = true">Editar</button>
        <button type="button" class="btn btn-danger" @click="deleteOpen = true">Eliminar</button>
      </div>
    </template>

    <RouterLink :to="{ name: 'projects' }" class="back">← Todos los proyectos</RouterLink>

    <div v-if="project.color || project.description" class="summary">
      <p v-if="project.color" class="color-label">
        <span class="color" :style="{ backgroundColor: project.color }" aria-hidden="true"></span>
        {{ colorName ?? 'Color personalizado' }}
      </p>
      <p v-if="project.description" class="description">{{ project.description }}</p>
    </div>

    <section aria-labelledby="project-tasks-title" class="tasks">
      <h2 id="project-tasks-title">Tareas pendientes</h2>
      <TaskTable
        v-if="activeTasks.length"
        :tasks="activeTasks"
        :projects="projects"
        :label="`Tareas pendientes de ${project.name}`"
        show-priority
        :show-updated="false"
      />
      <p v-else class="muted">No hay tareas pendientes en este proyecto.</p>
      <p v-if="completedCount" class="muted">
        {{ completedCount === 1 ? '1 tarea completada' : `${completedCount} tareas completadas` }}
        en este proyecto.
      </p>
    </section>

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
    <p class="muted">Este proyecto no existe o se ha eliminado.</p>
    <RouterLink :to="{ name: 'projects' }" class="back">← Todos los proyectos</RouterLink>
  </PageView>
</template>

<style scoped>
.back {
  justify-self: start;
  font-size: var(--font-size-sm);
}

.summary {
  display: grid;
  gap: var(--space-2);
}

.color-label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
}

.color {
  inline-size: 1rem;
  block-size: 1rem;
  flex-shrink: 0;
  border-radius: var(--radius-full);
}

.description {
  color: var(--color-text-muted);
  white-space: pre-line;
}

.tasks {
  display: grid;
  gap: var(--space-3);

  & h2 {
    font-size: var(--font-size-lg);
  }
}

.muted {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
</style>
