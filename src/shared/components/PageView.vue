<script setup lang="ts">
/** Estructura común de cada vista: encabezado con título y contenido. */
defineProps<{ title: string; subtitle?: string }>()
</script>

<template>
  <section class="page" aria-labelledby="page-title">
    <header class="page-header">
      <div class="heading">
        <slot name="before-title" />
        <div v-if="$slots['title-icon']" class="title-row">
          <slot name="title-icon" />
          <h1 id="page-title">{{ title }}</h1>
        </div>
        <h1 v-else id="page-title">{{ title }}</h1>
        <p v-if="subtitle" class="subtitle">{{ subtitle }}</p>
        <slot name="after-subtitle" />
      </div>
      <slot name="actions" />
    </header>
    <slot />
  </section>
</template>

<style scoped>
.page {
  display: grid;
  gap: var(--space-6);
  padding: var(--space-5) var(--page-gutter);
  /* Espacio para que el botón flotante no tape el final del contenido */
  padding-block-end: calc(var(--space-6) + 4.5rem);
  max-inline-size: var(--content-width);
  margin-inline: auto;
}

.page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: var(--space-3);
}

.heading {
  display: grid;
  gap: var(--space-1);
  min-inline-size: 0;

  & h1 {
    font-size: var(--font-size-2xl);
    letter-spacing: -0.02em;
    overflow-wrap: anywhere;
  }
}

.title-row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-inline-size: 0;
}

.subtitle {
  color: var(--color-text-muted);
}

@media (width >= 48rem) {
  .page {
    padding-block-start: 3.5rem;
  }
}
</style>
