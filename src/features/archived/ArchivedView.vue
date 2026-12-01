<script setup lang="ts">
import StatusTaskList from '@/features/tasks/StatusTaskList.vue'
</script>

<template>
  <StatusTaskList
    status="archived"
    title="Archived"
    intro="Tareas archivadas, fuera de las vistas de trabajo. Puedes reactivarlas cuando las necesites."
    empty="No hay tareas archivadas."
    :actions="['reopen']"
  />
</template>
