<script setup lang="ts">
/**
 * Pestaña temporal para comparar propuestas de color: cada una en modo claro y
 * oscuro a la vez, con su contraste medido, y la opción de probarla en toda la app.
 */
import { computed } from 'vue'
import PageView from '@/shared/components/PageView.vue'
import ThemePreview from './ThemePreview.vue'
import { DEFAULT_THEME, themeProposals } from './themes'
import { type ColorMode, useThemeProposal } from './useThemeProposal'

const { theme, mode, setTheme, setMode } = useThemeProposal()

const modes: { value: ColorMode; label: string }[] = [
  { value: 'light dark', label: 'Sistema' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
]

const activeName = computed(
  () => themeProposals.find((t) => t.id === theme.value)?.name ?? themeProposals[0]!.name,
)
</script>

<template>
  <PageView class="wide" title="Tema" subtitle="Propuestas de color en exploración">
    <div class="toolbar">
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
      <p class="active" role="status">
        En uso: <strong>{{ activeName }}</strong>
      </p>
      <button
        v-if="theme !== DEFAULT_THEME"
        type="button"
        class="btn"
        @click="setTheme(DEFAULT_THEME)"
      >
        Volver al tema actual
      </button>
    </div>

    <section
      v-for="proposal in themeProposals"
      :key="proposal.id"
      class="proposal"
      :aria-labelledby="`theme-${proposal.id}`"
    >
      <header class="proposal-header">
        <div>
          <h2 :id="`theme-${proposal.id}`">{{ proposal.name }}</h2>
          <p class="description">{{ proposal.description }}</p>
        </div>
        <button
          type="button"
          class="btn"
          :class="{ 'btn-primary': theme !== proposal.id }"
          :aria-pressed="theme === proposal.id"
          :disabled="theme === proposal.id"
          @click="setTheme(proposal.id)"
        >
          {{ theme === proposal.id ? 'En uso' : 'Probar en la app' }}
        </button>
      </header>
      <div class="previews">
        <div>
          <p class="mode-label">Claro</p>
          <ThemePreview :theme-id="proposal.id" scheme="light" />
        </div>
        <div>
          <p class="mode-label">Oscuro</p>
          <ThemePreview :theme-id="proposal.id" scheme="dark" />
        </div>
      </div>
    </section>
  </PageView>
</template>

<style scoped>
/* Más ancho que el resto de vistas para ver dos propuestas lado a lado */
.wide.wide {
  max-inline-size: 72rem;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: var(--space-3) var(--space-4);
  padding-inline: var(--space-3);
}

.active {
  min-block-size: var(--control-height);
  display: flex;
  align-items: center;
  color: var(--color-text-muted);

  & strong {
    margin-inline-start: 0.3em;
    color: var(--color-text);
  }
}

.proposal {
  display: grid;
  gap: var(--space-3);
  padding-inline: var(--space-3);
}

.proposal-header {
  display: flex;
  flex-wrap: wrap;
  align-items: start;
  justify-content: space-between;
  gap: var(--space-2) var(--space-4);

  & h2 {
    font-size: var(--font-size-lg);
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
