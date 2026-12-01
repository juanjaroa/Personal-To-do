<script setup lang="ts">
import { computed, ref } from 'vue'
import { isActive } from '@/domain'
import { projectRepository, taskRepository, useLiveQuery } from '@/data'
import AppIcon from '@/shared/components/AppIcon.vue'
import PageView from '@/shared/components/PageView.vue'
import ProjectFormDrawer from './ProjectFormDrawer.vue'

const { data: projects, loading } = useLiveQuery(() => projectRepository.all(), [])
const { data: tasks } = useLiveQuery(() => taskRepository.all(), [])

const formOpen = ref(false)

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
</script>

<template>
  <PageView title="Projects">
    <template #actions>
      <button type="button" class="btn" @click="formOpen = true">
        <AppIcon name="plus" />
        Nuevo proyecto
      </button>
    </template>

    <ul v-if="projects.length" role="list" class="project-grid">
      <li v-for="project in projects" :key="project.id">
        <RouterLink :to="{ name: 'project', params: { id: project.id } }" class="project-card">
          <span class="name">
            <span
              class="color"
              :class="{ none: !project.color }"
              :style="project.color ? { backgroundColor: project.color } : undefined"
              aria-hidden="true"
            ></span>
            {{ project.name }}
          </span>
          <span v-if="project.description" class="description">{{ project.description }}</span>
          <span class="count">{{ countLabel(activeCounts.get(project.id) ?? 0) }}</span>
        </RouterLink>
      </li>
    </ul>
    <p v-else-if="!loading" class="empty">
      Aún no tienes proyectos. Agrupa tareas relacionadas creando uno con «Nuevo proyecto».
    </p>

    <ProjectFormDrawer :open="formOpen" @close="formOpen = false" />
  </PageView>
</template>

<style scoped>
.project-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: var(--space-3);
}

.project-card {
  display: grid;
  gap: var(--space-2);
  block-size: 100%;
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background-color: var(--color-surface);
  color: var(--color-text);
  text-decoration: none;

  &:hover {
    border-color: var(--color-border-strong);
    box-shadow: var(--shadow-sm);
  }
}

.name {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-weight: var(--font-weight-bold);
}

.color {
  inline-size: 0.75rem;
  block-size: 0.75rem;
  flex-shrink: 0;
  border-radius: var(--radius-full);

  &.none {
    border: 1px dashed var(--color-border-strong);
  }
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

.empty {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
</style>
