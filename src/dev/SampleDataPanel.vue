<script setup lang="ts">
/**
 * Panel de desarrollo para cargar y quitar los datos de prueba.
 * Solo se monta con `import.meta.env.DEV`.
 */
import { onMounted, ref } from 'vue'
import { countSampleData, loadSampleData, removeSampleData } from './sampleDb'

const count = ref(0)
const busy = ref(false)
const status = ref('')

async function refresh() {
  count.value = await countSampleData()
}

async function run(action: () => Promise<void>, done: string) {
  busy.value = true
  try {
    await action()
    await refresh()
    status.value = done
  } catch (error) {
    status.value = `No se pudo completar: ${error instanceof Error ? error.message : error}`
  } finally {
    busy.value = false
  }
}

onMounted(refresh)
</script>

<template>
  <section class="panel" aria-labelledby="sample-data-title">
    <div>
      <h2 id="sample-data-title">Datos de prueba <span class="badge">Solo desarrollo</span></h2>
      <p class="description">
        Proyectos con cada color, tareas vencidas, de hoy, próximas y sin fecha con todas las
        prioridades y estados, hechas y archivadas. Se añaden junto a tus datos y se pueden quitar
        sin tocarlos.
      </p>
      <p class="description">
        {{ count ? `Cargadas: ${count} tareas de prueba.` : 'No hay datos de prueba cargados.' }}
      </p>
    </div>
    <div class="actions">
      <button
        type="button"
        class="btn btn-primary"
        :disabled="busy"
        @click="run(loadSampleData, 'Datos de prueba cargados.')"
      >
        {{ count ? 'Volver a cargar' : 'Cargar datos de prueba' }}
      </button>
      <button
        v-if="count"
        type="button"
        class="btn"
        :disabled="busy"
        @click="run(removeSampleData, 'Datos de prueba quitados.')"
      >
        Quitar datos de prueba
      </button>
    </div>
    <p class="visually-hidden" role="status">{{ status }}</p>
  </section>
</template>

<style scoped>
.panel {
  display: grid;
  gap: var(--space-3);
  margin-inline: var(--space-3);
  padding: var(--space-4);
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-lg);

  & h2 {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
    font-size: var(--font-size-lg);
  }
}

.badge {
  padding-inline: var(--space-2);
  border-radius: var(--radius-full);
  background-color: var(--color-accent);
  color: var(--color-on-accent);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
}

.description {
  max-inline-size: 40rem;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
</style>
