<script setup lang="ts">
/**
 * Vista de tareas en un estado concreto (Completed, Archived),
 * de la modificada más recientemente a la más antigua.
 */
import { computed } from 'vue'
import type { TaskStatus } from '@/domain'
import { projectRepository, taskRepository, useLiveQuery } from '@/data'
import PageView from '@/shared/components/PageView.vue'
import TaskTable, { type TaskAction } from './TaskTable.vue'

const props = defineProps<{
  status: TaskStatus
  title: string
  intro: string
  empty: string
  actions: TaskAction[]
}>()

const { data: tasks, loading } = useLiveQuery(
  () => taskRepository.byStatus(props.status),
  [],
  () => props.status,
)
const { data: projects } = useLiveQuery(() => projectRepository.all(), [])

const sorted = computed(() =>
  [...tasks.value].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
)
</script>

<template>
  <PageView :title="title">
    <p class="muted">{{ intro }}</p>
    <TaskTable
      v-if="sorted.length"
      :tasks="sorted"
      :projects="projects"
      :label="`Tareas en ${title}`"
      :actions="actions"
    />
    <p v-else-if="!loading" class="muted">{{ empty }}</p>
  </PageView>
</template>

<style scoped>
.muted {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
</style>
