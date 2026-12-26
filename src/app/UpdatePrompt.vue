<script setup lang="ts">
/**
 * Registro del service worker y avisos de PWA:
 * - "lista para usar sin conexión" tras la primera instalación,
 * - "nueva versión disponible" cuando hay una actualización (el usuario decide).
 */
import { watch } from 'vue'
import { useToast } from '@/shared/composables/useToast'
import { usePwaUpdate } from './pwaUpdate'

const { needRefresh, offlineReady, updateServiceWorker } = usePwaUpdate()
const toast = useToast()

watch(offlineReady, (ready) => {
  if (ready) toast.show('La aplicación ya funciona sin conexión')
})
</script>

<template>
  <div v-if="needRefresh" class="update-prompt" role="status">
    <span>Hay una nueva versión disponible.</span>
    <div class="button-row">
      <button type="button" class="btn" @click="needRefresh = false">Más tarde</button>
      <button type="button" class="btn btn-primary" @click="updateServiceWorker(true)">
        Actualizar
      </button>
    </div>
  </div>
</template>

<style scoped>
.update-prompt {
  position: fixed;
  inset-inline: var(--space-4);
  inset-block-start: var(--space-4);
  z-index: var(--z-toast);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  max-inline-size: 32rem;
  margin-inline: auto;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background-color: var(--color-surface-raised);
  backdrop-filter: var(--glass-blur);
  box-shadow: var(--shadow-lg);
  font-size: var(--font-size-sm);
}
</style>
