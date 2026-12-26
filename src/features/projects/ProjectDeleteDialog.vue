<script setup lang="ts">
/**
 * Confirmación de eliminación de proyecto con las dos opciones de la spec (4.2).
 * Por defecto se conservan las tareas, la opción que no puede borrar trabajo.
 */
import { computed, ref, useId, useTemplateRef, watch } from 'vue'
import type { Project, ProjectDeletionMode } from '@/domain'

const props = defineProps<{ open: boolean; project: Project; taskCount: number }>()
const emit = defineEmits<{ cancel: []; confirm: [mode: ProjectDeletionMode] }>()

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const titleId = useId()
const mode = ref<ProjectDeletionMode>('keep-tasks')

watch(
  () => props.open,
  (open) => {
    const el = dialog.value
    if (!el) return
    if (open) {
      mode.value = 'keep-tasks'
      el.showModal()
    } else if (el.open) {
      el.close()
    }
  },
)

const confirmLabel = computed(() => {
  if (mode.value === 'keep-tasks' || props.taskCount === 0) return 'Eliminar proyecto'
  return props.taskCount === 1
    ? 'Eliminar proyecto y 1 tarea'
    : `Eliminar proyecto y ${props.taskCount} tareas`
})

function onCancel(event: Event) {
  event.preventDefault()
  emit('cancel')
}
</script>

<template>
  <dialog ref="dialog" class="confirm-dialog" :aria-labelledby="titleId" @cancel="onCancel">
    <form class="content" @submit.prevent="emit('confirm', mode)">
      <h1 :id="titleId">¿Eliminar «{{ project.name }}»?</h1>

      <fieldset v-if="taskCount > 0" class="options">
        <legend>
          {{ taskCount === 1 ? 'Este proyecto tiene 1 tarea.' : `Este proyecto tiene ${taskCount} tareas.` }}
          ¿Qué quieres hacer con {{ taskCount === 1 ? 'ella' : 'ellas' }}?
        </legend>
        <label class="option">
          <input v-model="mode" type="radio" name="deletion-mode" value="keep-tasks" />
          <span>
            <strong>Conservar las tareas</strong>
            <small>Quedarán sin proyecto en sus vistas actuales.</small>
          </span>
        </label>
        <label class="option" data-danger>
          <input v-model="mode" type="radio" name="deletion-mode" value="delete-tasks" />
          <span>
            <strong>Eliminar también las tareas</strong>
            <small>Se eliminarán junto con el proyecto.</small>
          </span>
        </label>
      </fieldset>
      <p v-else class="hint">El proyecto no tiene tareas.</p>

      <div class="button-row">
        <button type="button" class="btn" autofocus @click="emit('cancel')">Cancelar</button>
        <button type="submit" class="btn btn-danger">{{ confirmLabel }}</button>
      </div>
    </form>
  </dialog>
</template>

<style scoped>
.confirm-dialog {
  inline-size: min(30rem, calc(100% - 2 * var(--space-4)));
  padding: 0;
  border: 0;
  border-radius: var(--radius-lg);
  background-color: var(--color-surface-raised);
  backdrop-filter: var(--glass-blur);
  color: var(--color-text);
  box-shadow:
    inset 0 0 0 1px var(--glass-edge),
    var(--shadow-lg);
  overscroll-behavior: contain;

  &::backdrop {
    overflow: hidden;
    overscroll-behavior: contain;
    background-color: var(--color-veil);
  }
}

.content {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-5);

  & h1 {
    font-size: var(--font-size-lg);
  }
}

.options {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  border: 0;

  & legend {
    margin-block-end: var(--space-2);
    font-size: var(--font-size-sm);
  }
}

.option {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);

  &:has(:checked) {
    border-color: var(--color-accent);
    box-shadow: inset 0 0 0 1px var(--color-accent);
  }

  &[data-danger]:has(:checked) {
    border-color: var(--color-danger);
    box-shadow: inset 0 0 0 1px var(--color-danger);
  }

  & input {
    margin-block-start: 0.2rem;
  }

  & span {
    display: grid;
    gap: var(--space-1);
  }

  & small {
    color: var(--color-text-muted);
  }
}

.hint {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
</style>
