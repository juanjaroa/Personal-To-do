<script setup lang="ts">
/**
 * Campo de texto de una línea que crece si el texto es largo.
 * Es un <textarea> a propósito: Chrome en Android muestra sobre el teclado una
 * barra de contraseñas, tarjetas y direcciones en los <input> de texto, aunque
 * tengan autocomplete="off", y no lo hace en los <textarea>.
 */
import { useTemplateRef } from 'vue'
import { useAutoGrow } from '../composables/useAutoGrow'

const model = defineModel<string>({ required: true })

const field = useTemplateRef<HTMLTextAreaElement>('field')
useAutoGrow(field, model, { minRows: 1, maxRows: 4 })

/** Enter envía el formulario. `beforeinput` también funciona con teclados táctiles. */
function onBeforeInput(event: Event) {
  const { inputType } = event as InputEvent
  if (inputType !== 'insertLineBreak' && inputType !== 'insertParagraph') return
  event.preventDefault()
  field.value?.form?.requestSubmit()
}

function onInput() {
  const el = field.value
  if (!el) return
  // Texto pegado: los saltos de línea pasan a espacios, sin mover el cursor.
  if (el.value.includes('\n')) {
    const caret = el.selectionStart
    el.value = el.value.replaceAll('\n', ' ')
    el.setSelectionRange(caret, caret)
  }
  model.value = el.value
}

defineExpose({ focus: () => field.value?.focus() })
</script>

<template>
  <textarea
    ref="field"
    class="line-field"
    rows="1"
    autocomplete="off"
    :value="model"
    @beforeinput="onBeforeInput"
    @input="onInput"
  ></textarea>
</template>

<style scoped>
.line-field {
  --line-field-height: var(--control-height);
  min-block-size: var(--line-field-height);
  padding-block: calc((var(--line-field-height) - 1lh) / 2 - 1px);
  line-height: var(--line-height);
  resize: none;

  /* En pantallas táctiles, el mismo alto que los demás campos y botones */
  @media (pointer: coarse) {
    --line-field-height: var(--tap-target-min);
  }

  /* El texto de ejemplo ocupa una sola línea, con puntos suspensivos si no cabe */
  &::placeholder {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
