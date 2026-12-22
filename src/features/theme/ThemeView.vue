<script setup lang="ts">
/**
 * Pestaña temporal de apariencia: el tema en claro y oscuro y, para vencidas,
 * prioridades y proyectos, cada opción lado a lado con su contraste medido y
 * la posibilidad de probarla en toda la app.
 */
import { defineAsyncComponent } from 'vue'
import PageView from '@/shared/components/PageView.vue'
import ThemePreview from './ThemePreview.vue'
import { appearanceGroups, type AppearanceKey } from './options'
import { type ColorMode, useAppearance } from './useAppearance'

const { appearance, mode, setOption, setMode } = useAppearance()

// Solo en desarrollo: en el build de producción esta rama desaparece
const SampleDataPanel = import.meta.env.DEV
  ? defineAsyncComponent(() => import('@/dev/SampleDataPanel.vue'))
  : null

const modes: { value: ColorMode; label: string }[] = [
  { value: 'light dark', label: 'Sistema' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
]

/** La apariencia actual con una opción cambiada, para su vista previa. */
const withOption = (key: AppearanceKey, id: string) => ({ ...appearance.value, [key]: id })
</script>

<template>
  <PageView class="wide" title="Tema" subtitle="Apariencia en exploración">
    <component :is="SampleDataPanel" v-if="SampleDataPanel" />

    <section class="group" aria-labelledby="theme-base">
      <header class="group-header">
        <div>
          <h2 id="theme-base">Tema</h2>
          <p class="description">
            Tonos por canal con acento amarillo, con las opciones que tengas en uso.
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
          <ThemePreview :appearance="appearance" scheme="light" />
        </div>
        <div>
          <p class="mode-label">Oscuro</p>
          <ThemePreview :appearance="appearance" scheme="dark" />
        </div>
      </div>
    </section>

    <section
      v-for="group in appearanceGroups"
      :key="group.key"
      class="group"
      :aria-labelledby="`group-${group.key}`"
    >
      <h2 :id="`group-${group.key}`">{{ group.title }}</h2>
      <article v-for="option in group.options" :key="option.id" class="option">
        <header class="option-header">
          <div>
            <h3>{{ option.name }}</h3>
            <p class="description">{{ option.description }}</p>
          </div>
          <button
            type="button"
            class="btn"
            :class="{ 'btn-primary': appearance[group.key] !== option.id }"
            :aria-pressed="appearance[group.key] === option.id"
            :disabled="appearance[group.key] === option.id"
            @click="setOption(group.key, option.id)"
          >
            {{ appearance[group.key] === option.id ? 'En uso' : 'Probar en la app' }}
          </button>
        </header>
        <div class="previews">
          <ThemePreview :appearance="withOption(group.key, option.id)" scheme="light" compact />
          <ThemePreview :appearance="withOption(group.key, option.id)" scheme="dark" compact />
        </div>
      </article>
    </section>
  </PageView>
</template>

<style scoped>
/* Más ancho que el resto de vistas para ver las opciones lado a lado */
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

.group-header,
.option-header {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: var(--space-2) var(--space-4);
}

.option {
  display: grid;
  gap: var(--space-2);

  & h3 {
    font-size: var(--font-size-md);
  }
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
