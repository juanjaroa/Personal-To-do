<script setup lang="ts">
import PageView from '@/shared/components/PageView.vue'
</script>

<template>
  <PageView title="Archived">
    <p class="placeholder">Las tareas archivadas aparecerán aquí.</p>
  </PageView>
</template>

<style scoped>
.placeholder {
  color: var(--color-text-muted);
}
</style>
