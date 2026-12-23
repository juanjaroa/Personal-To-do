<script setup lang="ts">
/**
 * Proyecto con su icono y su color junto al nombre. Es la forma única de
 * mostrar un proyecto en línea: filas de tareas, selectores y menús.
 */
import type { Project } from '@/domain'
import ProjectIcon from './ProjectIcon.vue'
import { projectColorAttrs } from './projectColors'

withDefaults(defineProps<{ project: Project; tile?: boolean }>(), { tile: false })
</script>

<template>
  <span class="project-label" :class="{ tile }" v-bind="projectColorAttrs(project.color)">
    <ProjectIcon :icon="project.icon" :tile="tile" size="sm" />
    <span class="name">{{ project.name }}</span>
  </span>
</template>

<style scoped>
.project-label {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  min-inline-size: 0;
  max-inline-size: 100%;

  &.tile {
    gap: var(--space-3);
  }
}

.name {
  min-inline-size: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
