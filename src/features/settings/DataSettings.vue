<script setup lang="ts">
/**
 * Copia de seguridad: exportar todos los datos a un archivo JSON e importarlo
 * en este u otro dispositivo. Importar combina: añade lo que falta, conserva lo
 * más reciente y nunca borra, así que no pide confirmación.
 *
 * En el móvil, exportar abre el menú Compartir del sistema; y una copia
 * compartida hacia Vinnie (public/share-target.js) llega aquí con ?copia=compartida.
 */
import { onMounted, ref, useTemplateRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { backupRepository, type ImportResult, takeSharedBackup, trashRepository, useLiveQuery } from '@/data'
import { BackupError, backupFileName, parseBackup } from '@/domain'
import AppIcon from '@/shared/components/AppIcon.vue'
import { useToast } from '@/shared/composables/useToast'

const toast = useToast()
const route = useRoute()
const router = useRouter()
const { data: trashCount } = useLiveQuery(() => trashRepository.count(), 0)
const fileInput = useTemplateRef<HTMLInputElement>('fileInput')
const busy = ref(false)
const error = ref('')

async function exportData() {
  error.value = ''
  busy.value = true
  try {
    const backup = await backupRepository.export()
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    if (matchMedia('(pointer: coarse)').matches && (await shareBackup(blob))) return
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = backupFileName()
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 0)
    toast.show('Copia exportada')
  } catch {
    error.value = 'No se pudo exportar la copia. Inténtalo de nuevo.'
  } finally {
    busy.value = false
  }
}

/**
 * En pantallas táctiles, el menú Compartir lleva la copia directo a WhatsApp,
 * Drive… Chrome para Android no deja compartir archivos .json, así que se
 * prueba también como texto (.txt, con el mismo contenido; la importación lo
 * acepta). Devuelve false si no se pudo compartir: entonces se descarga.
 */
async function shareBackup(blob: Blob): Promise<boolean> {
  const name = backupFileName()
  const candidates = [
    new File([blob], name, { type: 'application/json' }),
    new File([blob], name.replace(/\.json$/, '.txt'), { type: 'text/plain' }),
  ]
  const file = candidates.find((f) => navigator.canShare?.({ files: [f] }))
  if (!file) return false
  try {
    await navigator.share({ files: [file], title: 'Copia de Vinnie' })
    return true
  } catch (e) {
    return e instanceof DOMException && e.name === 'AbortError' // cancelado: no descargar
  }
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

function summary({ tasks, projects }: ImportResult): string {
  const parts = [
    tasks.added && plural(tasks.added, 'tarea nueva', 'tareas nuevas'),
    tasks.updated && plural(tasks.updated, 'tarea actualizada', 'tareas actualizadas'),
    projects.added && plural(projects.added, 'proyecto nuevo', 'proyectos nuevos'),
    projects.updated && plural(projects.updated, 'proyecto actualizado', 'proyectos actualizados'),
  ].filter(Boolean)
  return parts.length ? `Copia importada: ${parts.join(', ')}` : 'Copia importada: ya tenías todo al día'
}

async function importText(read: () => Promise<string>) {
  error.value = ''
  busy.value = true
  try {
    const result = await backupRepository.import(parseBackup(await read()))
    toast.show(summary(result))
  } catch (e) {
    error.value = e instanceof BackupError ? e.message : 'No se pudo importar la copia. Inténtalo de nuevo.'
  } finally {
    busy.value = false
  }
}

function importFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = '' // permite volver a elegir el mismo archivo
  if (file) void importText(() => file.text())
}

onMounted(async () => {
  if (route.query.copia !== 'compartida') return
  void router.replace({ query: {} })
  const text = await takeSharedBackup()
  if (text === null) error.value = 'No llegó ninguna copia. Vuelve a compartir el archivo con Vinnie.'
  else await importText(async () => text)
})
</script>

<template>
  <section class="group" aria-labelledby="settings-data">
    <h2 id="settings-data">Datos</h2>
    <div class="setting">
      <p class="help">
        Tus tareas solo se guardan en este dispositivo. Exporta una copia de vez en cuando y guárdala
        en un lugar seguro; al importarla se añade lo que falte y se conserva lo más reciente, sin
        borrar nada. Para pasarla a otro dispositivo, guárdala en Drive o en Archivos e impórtala
        desde allí.
      </p>
      <div class="button-row">
        <button type="button" class="btn" :aria-disabled="busy" @click="!busy && exportData()">
          <AppIcon name="download" />
          Exportar copia
        </button>
        <button type="button" class="btn" :aria-disabled="busy" @click="!busy && fileInput?.click()">
          <AppIcon name="upload" />
          Importar copia
        </button>
        <input
          ref="fileInput"
          type="file"
          accept="application/json,.json,application/octet-stream,text/plain,.txt"
          hidden
          @change="importFile"
        />
      </div>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
    </div>
    <div class="setting">
      <RouterLink :to="{ name: 'trash' }" class="trash-link">
        <AppIcon name="trash" />
        Papelera<span v-if="trashCount" class="count">{{ trashCount }}</span>
        <AppIcon name="chevron" class="chevron" />
      </RouterLink>
      <p class="help">Lo eliminado se puede restaurar durante 30 días.</p>
    </div>
  </section>
</template>

<style scoped>
/* Alineados con el texto, no a la derecha como en los formularios */
.button-row {
  justify-content: flex-start;
}

.trash-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-block-size: var(--tap-target-min);
  font-weight: var(--font-weight-medium);

  & .count {
    color: var(--color-text-muted);
    font-weight: var(--font-weight-normal);
  }

  /* La flecha del desplegable, girada: «abre otra página» */
  & .chevron {
    rotate: -90deg;
  }
}

.error {
  color: var(--color-danger);
  font-size: var(--font-size-sm);
}
</style>
