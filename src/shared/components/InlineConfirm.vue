<script setup lang="ts">
/**
 * Confirmación en línea para acciones destructivas o cambios sin guardar.
 * Al aparecer enfoca la opción segura; el mensaje se asocia a ambos botones
 * para que los lectores de pantalla lo anuncien.
 */
import { onMounted, useId, useTemplateRef } from 'vue'

withDefaults(defineProps<{ confirmLabel: string; cancelLabel?: string }>(), {
  cancelLabel: 'Cancelar',
})
const emit = defineEmits<{ confirm: []; cancel: [] }>()

const messageId = useId()
const cancelButton = useTemplateRef<HTMLButtonElement>('cancelButton')

onMounted(() => cancelButton.value?.focus())
</script>

<template>
  <div class="inline-confirm">
    <p :id="messageId"><slot /></p>
    <div class="button-row">
      <button type="button" class="btn btn-danger" :aria-describedby="messageId" @click="emit('confirm')">
        {{ confirmLabel }}
      </button>
      <button
        ref="cancelButton"
        type="button"
        class="btn"
        :aria-describedby="messageId"
        @click="emit('cancel')"
      >
        {{ cancelLabel }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.inline-confirm {
  display: grid;
  gap: var(--space-3);
  padding: var(--space-3);
  border: 1px solid var(--color-warning);
  border-radius: var(--radius-md);
  background-color: color-mix(in oklch, var(--color-warning) 10%, transparent);
}
</style>
