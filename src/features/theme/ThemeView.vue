<script setup lang="ts">
/**
 * Pestaña de desarrollo (solo con pnpm dev): datos de prueba y el tema en claro
 * y oscuro a la vez, con el contraste medido.
 */
import PageView from '@/shared/components/PageView.vue'
import SelectMenu from '@/shared/components/SelectMenu.vue'
import SampleDataPanel from '@/dev/SampleDataPanel.vue'
import ThemePreview from './ThemePreview.vue'
import { type ColorMode, useAppearance } from './useAppearance'
import { LIGHT_VARIANTS, useLightVariant } from '@/dev/lightVariant'

const { mode, setMode } = useAppearance()
const { variant, setVariant } = useLightVariant()
const variantOptions = LIGHT_VARIANTS.map(({ value, label }) => ({ value, label }))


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
          <SelectMenu
            id="theme-mode"
            :model-value="mode"
            :options="modes"
            label="Modo de la app"
            @update:model-value="setMode"
          />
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

    <section class="group" aria-labelledby="theme-light-variants">
      <header class="group-header">
        <div>
          <h2 id="theme-light-variants">Variantes del tema claro</h2>
          <p class="description">
            El oscuro no cambia. Aplica una variante a la app y pon el modo en Claro para probarla
            con tus datos.
          </p>
        </div>
        <div class="field">
          <label for="light-variant">Tema claro de la app</label>
          <SelectMenu
            id="light-variant"
            :model-value="variant"
            :options="variantOptions"
            label="Tema claro de la app"
            @update:model-value="setVariant"
          />
        </div>
      </header>
      <div class="previews variants">
        <div v-for="v in LIGHT_VARIANTS" :key="v.value">
          <p class="mode-label">{{ v.label }}<template v-if="v.value === variant"> · en uso</template></p>
          <p class="variant-description">{{ v.description }}</p>
          <ThemePreview scheme="light" :variant="v.value" />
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

.variant-description {
  margin-block-end: var(--space-2);
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

@media (width >= 64rem) {
  .previews.variants {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (width >= 40rem) {
  .previews {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
