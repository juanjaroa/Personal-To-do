<script setup lang="ts" generic="T extends string | null">
/**
 * Selector desplegable con la estética de la app. El menú de un <select> nativo
 * lo dibuja el sistema y no se puede adaptar, así que es un botón que abre un
 * menú (popover anclado al botón, como DateMenu).
 *
 * Teclado: Enter o Espacio abren; las flechas, Inicio y Fin recorren las
 * opciones; Enter elige; Escape cierra. Al abrir se enfoca la opción elegida.
 * Los slots `selected` y `option` permiten añadir iconos (ver ProjectMenu).
 */
import { computed, nextTick, useId, useTemplateRef } from 'vue'
import AppIcon from './AppIcon.vue'

export interface SelectOption<V> {
  value: V
  label: string
}

const props = withDefaults(
  defineProps<{
    modelValue: T
    options: readonly SelectOption<T>[]
    /** Qué se elige, para lectores de pantalla (p. ej. «Prioridad»). */
    label: string
    /** Texto del botón cuando el valor coincide con `placeholderValue`. */
    placeholder?: string
    placeholderValue?: T
    /** Chip compacto (composer) o campo a todo el ancho (formularios). */
    variant?: 'chip' | 'field'
    /** id del botón, para asociarle un <label>. */
    id?: string
  }>(),
  { placeholder: undefined, placeholderValue: undefined, variant: 'field', id: undefined },
)
const emit = defineEmits<{ 'update:modelValue': [value: T] }>()

const menuId = useId()
const anchorName = `--select-${menuId.replace(/[^\w-]/g, '')}`
const menu = useTemplateRef<HTMLElement>('menu')

const selected = computed(() => props.options.find((o) => o.value === props.modelValue))
const showPlaceholder = computed(
  () => props.placeholder !== undefined && props.modelValue === props.placeholderValue,
)

function choose(value: T) {
  menu.value?.hidePopover()
  if (value !== props.modelValue) emit('update:modelValue', value)
}

function optionButtons(): HTMLButtonElement[] {
  return [...(menu.value?.querySelectorAll<HTMLButtonElement>('.option') ?? [])]
}

async function onToggle(event: Event) {
  if ((event as ToggleEvent).newState !== 'open') return
  await nextTick()
  const buttons = optionButtons()
  ;(buttons.find((b) => b.getAttribute('aria-pressed') === 'true') ?? buttons[0])?.focus()
}

function onKeydown(event: KeyboardEvent) {
  const buttons = optionButtons()
  const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
  const target = {
    ArrowDown: Math.min(index + 1, buttons.length - 1),
    ArrowUp: Math.max(index - 1, 0),
    Home: 0,
    End: buttons.length - 1,
  }[event.key]
  if (target === undefined) return
  event.preventDefault()
  buttons[target]?.focus()
}
</script>

<template>
  <button
    :id="id"
    type="button"
    class="select-button"
    :class="[variant, { empty: showPlaceholder }]"
    :popovertarget="menuId"
    :aria-label="`${label}: ${selected?.label ?? ''}. Cambiar`"
    :style="{ anchorName }"
  >
    <span v-if="showPlaceholder" class="text">{{ placeholder }}</span>
    <span v-else class="current">
      <slot name="selected" :option="selected">
        <span class="text">{{ selected?.label }}</span>
      </slot>
    </span>
    <AppIcon name="chevron" class="chevron" />
  </button>

  <div
    :id="menuId"
    ref="menu"
    popover="auto"
    class="select-menu"
    role="group"
    :aria-label="`Elegir ${label.toLowerCase()}`"
    :style="{ positionAnchor: anchorName }"
    @toggle="onToggle"
    @keydown="onKeydown"
  >
    <button
      v-for="option in options"
      :key="String(option.value)"
      type="button"
      class="option"
      :aria-pressed="option.value === modelValue"
      @click="choose(option.value)"
    >
      <slot name="option" :option="option">
        <span class="text">{{ option.label }}</span>
      </slot>
      <AppIcon v-if="option.value === modelValue" name="check" class="check" />
    </button>
  </div>
</template>

<style scoped>
.select-button {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  max-inline-size: 100%;
  border: 0;
  background-color: var(--color-field);
  box-shadow: inset 0 0 0 1px var(--field-edge);
  color: var(--color-text);
  text-align: start;

  &:hover {
    background-color: var(--color-surface-hover);
  }

  &:focus-visible {
    outline-offset: 0;
  }

  &.empty {
    color: var(--color-text-muted);
  }

  /* Chips del composer: mismo alto que campos y botones */
  &.chip {
    min-block-size: var(--control-height);
    max-inline-size: 12rem;
    gap: var(--chip-gap, var(--space-2));
    padding-inline: var(--chip-padding, var(--space-4));
    border-radius: var(--radius-control);
    font-size: var(--font-size-sm);
  }

  &.field {
    inline-size: 100%;
    min-block-size: var(--control-height);
    padding-inline: var(--space-4);
    border-radius: var(--radius-field);
  }
}

.current {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-inline-size: 0;
}

/* min-inline-size: 0 permite recortar con «…» los textos largos */
.text {
  flex: 1;
  min-inline-size: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chevron {
  flex-shrink: 0;
  color: var(--color-text-muted);
}

.select-menu {
  inline-size: 14rem;
  /* Al menos tan ancho como el botón, donde se puede medir */
  inline-size: max(anchor-size(inline), 14rem);
  max-inline-size: calc(100vi - 2 * var(--space-3));
  max-block-size: min(24rem, 70dvb);
  overflow-x: hidden;
  overflow-y: auto;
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
    align-content: start;
  }

  /* Sin anclaje CSS, el navegador centra el menú en la pantalla */
  @supports (position-area: block-end) {
    inset: auto;
    margin: var(--space-1) 0;
    position-area: block-end span-inline-end;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
  }
}

.option {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-inline-size: 0;
  min-block-size: 2.75rem;
  padding-inline: var(--space-3);
  border: 0;
  border-radius: var(--radius-md);
  background: transparent;
  color: inherit;
  text-align: start;

  &:hover,
  &:focus-visible {
    background-color: var(--color-surface-hover);
  }

  &:focus-visible {
    outline-offset: -1px;
  }

  &[aria-pressed='true'] {
    font-weight: var(--font-weight-bold);
    color: var(--color-accent-text);
  }
}

.check {
  flex-shrink: 0;
  margin-inline-start: auto;
}
</style>
