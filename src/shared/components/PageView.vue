<script setup lang="ts">
/** Estructura común de cada vista: encabezado con título y contenido. */
defineProps<{ title: string }>()
</script>

<template>
  <section class="page" aria-labelledby="page-title">
    <header class="page-header">
      <h1 id="page-title">{{ title }}</h1>
      <slot name="actions" />
    </header>
    <slot />
  </section>
</template>

<style scoped>
.page {
  display: grid;
  gap: var(--space-5);
  padding: var(--space-5) var(--space-4);
  /* Espacio para que el botón flotante no tape el final del contenido */
  padding-block-end: calc(var(--space-6) + 3.5rem);
  max-inline-size: 72rem;
  margin-inline: auto;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);

  & h1 {
    font-size: var(--font-size-xl);
  }
}
</style>
