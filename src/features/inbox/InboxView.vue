<script setup lang="ts">
import PageView from '@/shared/components/PageView.vue'
</script>

<template>
  <PageView title="Inbox">
    <p class="placeholder">Las tareas capturadas con Quick Add aparecerán aquí hasta que las confirmes.</p>
  </PageView>
</template>

<style scoped>
.placeholder {
  color: var(--color-text-muted);
}
</style>
