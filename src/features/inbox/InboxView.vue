<script setup lang="ts">
import { computed } from 'vue'
import { projectRepository, taskRepository, useLiveQuery } from '@/data'
import PageView from '@/shared/components/PageView.vue'
import TaskTable from '@/features/tasks/TaskTable.vue'

const { data: tasks, loading } = useLiveQuery(() => taskRepository.inbox(), [])
const { data: projects } = useLiveQuery(() => projectRepository.all(), [])

/** Las capturas más recientes primero. */
const sorted = computed(() => [...tasks.value].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
</script>

<template>
  <PageView title="Inbox">
    <p class="intro">
      Tareas capturadas pendientes de organizar. Ajusta su prioridad, fecha o proyecto y
      confírmalas para moverlas a Overview.
    </p>

    <TaskTable
      v-if="sorted.length"
      :tasks="sorted"
      :projects="projects"
      label="Tareas en Inbox"
      :actions="['confirm', 'complete', 'archive']"
      show-priority
      :show-updated="false"
    />
    <p v-else-if="!loading" class="empty">
      Inbox está vacío. Las tareas que crees con «Nueva tarea» aparecerán aquí.
    </p>
  </PageView>
</template>

<style scoped>
.intro,
.empty {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
</style>
