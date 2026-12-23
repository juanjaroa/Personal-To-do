<script setup lang="ts">
/**
 * Versión instalada y búsqueda de actualizaciones bajo demanda, sin esperar a
 * que el navegador compruebe por su cuenta (ver src/app/pwaUpdate.ts).
 */
import { computed, ref } from 'vue'
import { type UpdateCheck, usePwaUpdate } from '@/app/pwaUpdate'
import AppIcon from '@/shared/components/AppIcon.vue'

const version = __APP_VERSION__
const { needRefresh, updateServiceWorker, checkForUpdate } = usePwaUpdate()

const checking = ref(false)
const result = ref<UpdateCheck | null>(null)
const available = computed(() => needRefresh.value || result.value === 'available')

const messages: Record<Exclude<UpdateCheck, 'available'>, string> = {
  latest: 'Tienes la última versión.',
  offline: 'Sin conexión: inténtalo cuando vuelvas a tener internet.',
  unavailable: 'Las actualizaciones solo se comprueban en la app publicada.',
}
const status = computed(() => {
  if (checking.value) return 'Buscando…'
  if (!result.value || result.value === 'available') return ''
  return messages[result.value]
})

async function check() {
  if (checking.value) return
  checking.value = true
  result.value = null
  try {
    result.value = await checkForUpdate()
  } finally {
    checking.value = false
  }
}
</script>

<template>
  <section class="group" aria-labelledby="settings-about">
    <h2 id="settings-about">Acerca de</h2>
    <div class="setting">
      <p class="setting-label">Vinnie {{ version }}</p>
      <template v-if="available">
        <p class="help">Hay una nueva versión disponible.</p>
        <button type="button" class="btn btn-primary" @click="updateServiceWorker(true)">
          <AppIcon name="refresh" />
          Actualizar
        </button>
      </template>
      <button v-else type="button" class="btn" :aria-disabled="checking" @click="check">
        <AppIcon name="refresh" />
        Buscar actualizaciones
      </button>
      <p class="help" role="status">{{ status }}</p>
    </div>
  </section>
</template>
