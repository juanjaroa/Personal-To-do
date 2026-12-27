<script setup lang="ts">
/** Título del panel de tarea nueva: nombra el proyecto elegido, en su color. */
import { computed } from 'vue'
import { projectRepository, useLiveQuery } from '@/data'
import { projectColorAttrs } from '@/features/projects/projectColors'
import { useTaskDraft } from './useTaskDraft'

const props = defineProps<{ defaultProjectId?: string }>()

const { draft } = useTaskDraft()
const { data: projects } = useLiveQuery(() => projectRepository.all(), [])

const project = computed(() => {
  const id = draft.projectId ?? props.defaultProjectId
  return projects.value.find((p) => p.id === id)
})
</script>

<template>
  <span v-if="project" class="project-title" v-bind="projectColorAttrs(project.color)">
    Nueva tarea en {{ project.name }}
  </span>
  <template v-else>Nueva tarea</template>
</template>
