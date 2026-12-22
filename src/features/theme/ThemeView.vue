<script setup lang="ts">
/**
 * Pestaña de desarrollo (solo con pnpm dev): datos de prueba y el tema en claro
 * y oscuro a la vez, con el contraste medido.
 */
import PageView from '@/shared/components/PageView.vue'
import SampleDataPanel from '@/dev/SampleDataPanel.vue'
import ThemePreview from './ThemePreview.vue'
import { type ColorMode, useAppearance } from './useAppearance'

const { mode, setMode } = useAppearance()


const modes: { value: ColorMode; label: string }[] = [
  { value: 'light dark', label: 'Sistema' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
]
</script>

<template>
  <PageView class="wide" title="Tema" subtitle="Herramientas de desarrollo">
    <SampleDataPanel />

    <section class="group" aria-labelledby="theme-base">
      <header class="group-header">
        <div>
          <h2 id="theme-base">Tema</h2>
          <p class="description">
            Tonos por canal con acento amarillo, en claro y oscuro a la vez.
          </p>
        </div>
        <div class="field">
          <label for="theme-mode">Modo de la app</label>
          <select
            id="theme-mode"
            class="input"
            :value="mode"
            @change="setMode(($event.target as HTMLSelectElement).value as ColorMode)"
          >
            <option v-for="m in modes" :key="m.value" :value="m.value">{{ m.label }}</option>
          </select>
        </div>
      </header>
      <div class="previews">
        <div>
          <p class="mode-label">Claro</p>
          <ThemePreview scheme="light" />
        </div>
        <div>
          <p class="mode-label">Oscuro</p>
          <ThemePreview scheme="dark" />
        </div>
      </div>
    </section>
  </PageView>
</template>

<style scoped>
/* Más ancho que el resto de vistas para ver claro y oscuro lado a lado */
.wide.wide {
  max-inline-size: 72rem;
}

.group {
  display: grid;
  gap: var(--space-4);
  padding-inline: var(--space-3);

  & h2 {
    font-size: var(--font-size-xl);
  }
}

.group-header {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: var(--space-2) var(--space-4);
}


.description {
  max-inline-size: 36rem;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.previews {
  display: grid;
  gap: var(--space-3);
}

.mode-label {
  margin-block-end: var(--space-1);
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

@media (width >= 40rem) {
  .previews {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
