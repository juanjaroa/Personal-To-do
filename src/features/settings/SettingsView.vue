<script setup lang="ts">
/** Ajustes del dispositivo: el tema, la copia de los datos y la versión de la app. */
import AboutSettings from './AboutSettings.vue'
import DataSettings from './DataSettings.vue'
import PageView from '@/shared/components/PageView.vue'
import SegmentedControl from '@/shared/components/SegmentedControl.vue'
import { type ColorMode, useAppearance } from '@/features/theme/useAppearance'

const { mode, setMode } = useAppearance()

const themes = [
  { value: 'light', label: 'Claro', icon: 'sun' },
  { value: 'dark', label: 'Oscuro', icon: 'moon' },
  { value: 'light dark', label: 'Sistema', icon: 'monitor' },
] as const satisfies readonly { value: ColorMode; label: string; icon: string }[]
</script>

<template>
  <PageView title="Ajustes">
    <section class="group" aria-labelledby="settings-appearance">
      <h2 id="settings-appearance">Apariencia</h2>
      <div class="setting">
        <!-- Visible; el grupo se anuncia por su leyenda «Tema» -->
        <p class="setting-label" aria-hidden="true">Tema</p>
        <SegmentedControl
          legend="Tema"
          aria-describedby="settings-theme-help"
          :model-value="mode"
          :options="themes"
          @update:model-value="setMode"
        />
        <p id="settings-theme-help" class="help">
          Sistema sigue la configuración del dispositivo. Se guarda solo en este dispositivo.
        </p>
      </div>
    </section>

    <DataSettings />

    <AboutSettings />
  </PageView>
</template>

<style scoped>
/* :deep para que DataSettings.vue use los mismos estilos */
:deep(.group) {
  display: grid;
  gap: var(--space-3);

  & h2 {
    padding-block-end: var(--space-2);
    border-block-end: 1px solid var(--color-border);
    font-size: var(--font-size-md);
  }
}

:deep(.setting) {
  display: grid;
  justify-items: start;
  gap: var(--space-2);
}

:deep(.setting-label) {
  font-weight: var(--font-weight-medium);
}

:deep(.help) {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
</style>
