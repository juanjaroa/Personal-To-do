<script setup lang="ts" generic="T extends string">
/**
 * Control segmentado: pocas opciones excluyentes, todas a la vista (p. ej. el
 * tema en Ajustes). Son radios reales, así que las flechas cambian la opción y
 * el lector de pantalla anuncia el grupo por su leyenda.
 */
import { useId } from 'vue'
import AppIcon, { type IconName } from './AppIcon.vue'

defineProps<{
  /** Nombre del grupo; se anuncia aunque no se vea. */
  legend: string
  options: readonly { value: T; label: string; icon?: IconName }[]
}>()
const model = defineModel<T>({ required: true })

const name = useId()
</script>

<template>
  <fieldset class="segmented">
    <legend class="visually-hidden">{{ legend }}</legend>
    <label v-for="option in options" :key="option.value" class="segment">
      <input
        v-model="model"
        type="radio"
        :name="name"
        :value="option.value"
      />
      <AppIcon v-if="option.icon" :name="option.icon" />
      <span>{{ option.label }}</span>
    </label>
  </fieldset>
</template>

<style scoped>
/* Mismo aspecto que las pestañas de Hechas: pastilla con la opción elegida en relieve */
.segmented {
  display: inline-flex;
  flex-wrap: wrap;
  gap: var(--space-1);
  max-inline-size: 100%;
  margin: 0;
  padding: var(--space-1);
  border: 0;
  border-radius: var(--radius-control);
  background-color: var(--color-surface-hover);
  box-shadow: inset 0 0 0 1px var(--glass-edge);
}

.segment {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-block-size: calc(var(--control-height) - 2 * var(--space-1));
  padding-inline: var(--space-4);
  border-radius: var(--radius-control);
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  cursor: pointer;

  &:hover {
    color: var(--color-text);
  }

  /*
   * Radio oculto pero enfocable. No se usa .visually-hidden: deja de ocultar
   * con el foco (pensada para enlaces de salto) y el radio aparecería al elegir.
   */
  & input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }

  &:has(:checked) {
    background-color: var(--color-surface);
    color: var(--color-heading);
    box-shadow: var(--shadow-sm);
  }

  &:has(:focus-visible) {
    outline: var(--focus-ring);
    outline-offset: 0;
  }
}

@media (forced-colors: active) {
  .segment:has(:checked) {
    outline: 2px solid CanvasText;
  }
}
</style>
