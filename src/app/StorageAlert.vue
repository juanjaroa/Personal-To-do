<script setup lang="ts">
/** Aviso cuando no se puede leer o guardar: nunca debe parecer que no hay tareas. */
import { onBeforeUnmount, onMounted } from 'vue'
import { checkStorage, db, useStorageStatus } from '@/data'

const { state, detail } = useStorageStatus()

function onVisible() {
  if (document.visibilityState === 'visible') checkStorage()
}

onMounted(() => {
  checkStorage()
  document.addEventListener('visibilitychange', onVisible)
})
onBeforeUnmount(() => document.removeEventListener('visibilitychange', onVisible))

function retry() {
  db.close()
  location.reload()
}
</script>

<template>
  <div role="alert">
    <section v-if="state !== 'ok'" class="storage-alert">
      <h2>No se puede acceder a tus tareas guardadas</h2>
      <p>El almacenamiento de este dispositivo no responde. Mientras tanto, los cambios no se guardan.</p>
      <ol>
        <li>Cierra otras pestañas o ventanas de Vinnie y pulsa «Reintentar».</li>
        <li>
          Si sigue igual en Android: Ajustes › Aplicaciones › Chrome › Forzar detención, y abre
          Vinnie de nuevo.
        </li>
      </ol>
      <p><strong>No borres los datos del sitio ni de Chrome:</strong> perderías las tareas.</p>
      <div class="actions">
        <button type="button" class="btn btn-primary" @click="retry">Reintentar</button>
        <span class="detail">{{ detail }}</span>
      </div>
    </section>
  </div>
</template>

<style scoped>
.storage-alert {
  display: grid;
  gap: var(--space-3);
  max-inline-size: calc(var(--content-width) - 2 * var(--space-3));
  margin: var(--space-4) auto 0;
  padding: var(--space-4);
  border: 1px solid var(--color-danger);
  border-radius: var(--radius-lg);
  background-color: var(--color-surface);

  @media (width < 48rem) {
    margin-inline: var(--page-gutter);
  }

  & h2 {
    font-size: var(--font-size-lg);
  }

  & ol {
    display: grid;
    gap: var(--space-1);
    padding-inline-start: var(--space-5);
  }
}

.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
}

.detail {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  overflow-wrap: anywhere;
}
</style>
