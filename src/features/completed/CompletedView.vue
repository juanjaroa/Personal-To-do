<script setup lang="ts">
import StatusTaskList from '@/features/tasks/StatusTaskList.vue'
</script>

<template>
  <StatusTaskList
    status="completed"
    title="Completed"
    intro="Tareas finalizadas. Conservan toda su información y puedes reactivarlas en cualquier momento."
    empty="Todavía no has completado ninguna tarea."
    :actions="['reopen', 'archive']"
  />
</template>
