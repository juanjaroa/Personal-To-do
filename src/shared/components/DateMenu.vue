<script setup lang="ts">
/**
 * Botón que muestra una fecha y abre un menú con los destinos habituales
 * (hoy, mañana, próxima semana) y un selector para cualquier otro día.
 */
import { computed, ref, useId, useTemplateRef } from 'vue'
import { addDays, type DateKey, isValidDateKey, nextMonday } from '@/domain'
import { useToday } from '../composables/useToday'
import { capitalize, formatRelativeDay } from '../format'
import AppIcon from './AppIcon.vue'

const props = withDefaults(
  defineProps<{
    modelValue: DateKey | null
    /** A qué se refiere la fecha, para lectores de pantalla (p. ej. el título). */
    context?: string
    /** Texto del botón cuando no hay fecha; sin él se muestra solo el icono. */
    placeholder?: string
    /** Estilo del botón: discreto en las filas, con borde en formularios. */
    variant?: 'plain' | 'chip'
  }>(),
  { context: '', placeholder: '', variant: 'plain' },
)
const emit = defineEmits<{ 'update:modelValue': [value: DateKey | null] }>()

const today = useToday()
const id = useId()
const anchorName = `--date-${id.replace(/[^\w-]/g, '')}`
const menu = useTemplateRef<HTMLElement>('menu')

const label = computed(() =>
  props.modelValue ? formatRelativeDay(props.modelValue, today.value) : props.placeholder,
)
const accessibleLabel = computed(() => {
  const value = props.modelValue ? label.value : 'sin fecha'
  return `Fecha${props.context ? ` de «${props.context}»` : ''}: ${value}. Cambiar`
})

const options = computed(() => [
  { label: 'Hoy', value: today.value, hint: '' },
  { label: 'Mañana', value: addDays(today.value, 1), hint: '' },
  {
    label: 'Próxima semana',
    value: nextMonday(today.value),
    hint: formatRelativeDay(nextMonday(today.value), today.value),
  },
])

const draft = ref('')
/** Al teclear, el campo emite fechas intermedias (año 0002…): se espera al cierre. */
let typing = false

function onToggle(event: Event) {
  if ((event as ToggleEvent).newState === 'open') {
    draft.value = props.modelValue ?? ''
    typing = false
  } else if (typing) {
    typing = false
    if (isValidDateKey(draft.value) && draft.value >= '1900-01-01') commit(draft.value)
  }
}

function commit(value: DateKey | null) {
  if (value !== props.modelValue) emit('update:modelValue', value)
}

function choose(value: DateKey | null) {
  typing = false
  menu.value?.hidePopover()
  commit(value)
}

function onDateKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    event.preventDefault()
    menu.value?.hidePopover()
  } else if (event.key === 'Escape') {
    typing = false
  } else if (event.key !== 'Tab') {
    typing = true
  }
}

function onDateChange() {
  if (!typing && isValidDateKey(draft.value)) choose(draft.value)
}
</script>

<template>
  <button
    type="button"
    class="date-button"
    :class="[variant, { empty: !modelValue }]"
    :popovertarget="id"
    :aria-label="accessibleLabel"
    :style="{ anchorName }"
  >
    <AppIcon v-if="!modelValue || variant === 'chip'" name="calendar" />
    <span v-if="label" class="date-label">{{ variant === 'chip' ? capitalize(label) : label }}</span>
  </button>

  <div
    :id="id"
    ref="menu"
    popover="auto"
    class="date-menu"
    role="group"
    aria-label="Elegir fecha"
    :style="{ positionAnchor: anchorName }"
    @toggle="onToggle"
  >
    <button
      v-for="option in options"
      :key="option.label"
      type="button"
      class="option"
      :aria-pressed="modelValue === option.value"
      @click="choose(option.value)"
    >
      <span>{{ option.label }}</span>
      <span v-if="option.hint" class="hint">{{ option.hint }}</span>
    </button>
    <label class="other">
      <span>Otro día</span>
      <input
        v-model="draft"
        type="date"
        class="input"
        @keydown="onDateKeydown"
        @pointerdown="typing = false"
        @change="onDateChange"
      />
    </label>
    <button v-if="modelValue" type="button" class="option" @click="choose(null)">Quitar fecha</button>
  </div>
</template>

<style scoped>
.date-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-block-size: 2.25rem;
  min-inline-size: 2.25rem;
  padding-inline: var(--space-2);
  border: 1px solid transparent;
  border-radius: var(--radius-control);
  background: transparent;
  color: inherit;
  font-size: var(--font-size-sm);
  white-space: nowrap;

  &:hover {
    background-color: var(--color-surface-hover);
  }

  &.empty {
    color: var(--color-text-muted);
  }

  /* Igual que los chips de SelectMenu: contorno sutil, fondo de campo, mismo alto */
  &.chip {
    min-block-size: var(--control-height);
    padding-inline: var(--chip-padding, var(--space-4));
    background-color: var(--color-field);
    box-shadow: inset 0 0 0 1px var(--field-edge);

    &:hover {
      background-color: var(--color-surface-hover);
    }

    /* En móvil el texto basta, y deja sitio al nombre del proyecto */
    @media (width < 48rem) {
      & .icon {
        display: none;
      }
    }
  }
}

.date-menu {
  inline-size: 15rem;
  padding: var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background-color: var(--color-menu);
  backdrop-filter: var(--glass-blur);
  color: var(--color-text);
  box-shadow: var(--shadow-lg);
  font-size: var(--font-size-sm);

  &:popover-open {
    display: grid;
  }

  /* Sin anclaje CSS, el navegador centra el menú en la pantalla */
  @supports (position-area: block-end) {
    inset: auto;
    margin: var(--space-1) 0;
    position-area: block-end span-inline-start;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
  }
}

.option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-block-size: 2.5rem;
  padding-inline: var(--space-3);
  border: 0;
  border-radius: var(--radius-control);
  background: transparent;
  text-align: start;

  &:hover {
    background-color: var(--color-surface-hover);
  }

  &[aria-pressed='true'] {
    font-weight: var(--font-weight-bold);
    color: var(--color-accent-text);
  }
}

.hint {
  color: var(--color-text-muted);
}

.other {
  display: grid;
  gap: var(--space-1);
  padding: var(--space-2) var(--space-3);
  color: var(--color-text-muted);

  & .input {
    color: var(--color-text);
  }
}
</style>
