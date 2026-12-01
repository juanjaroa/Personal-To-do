<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { TASK_PRIORITIES, type TaskPriority, ValidationError } from '@/domain'
import { projectRepository, taskRepository, useLiveQuery } from '@/data'
import AppDrawer from '@/shared/components/AppDrawer.vue'
import AppIcon from '@/shared/components/AppIcon.vue'
import { useInactivityTimer } from '@/shared/composables/useInactivityTimer'
import { PRIORITY_LABELS } from '@/shared/labels'

/** Spec 5.8: cierre automático tras 15 s de inactividad. */
const IDLE_TIMEOUT_MS = 15_000

const open = ref(false)
const showOptions = ref(false)
const confirmingDiscard = ref(false)
const errorMessage = ref('')
const statusMessage = ref('')

const title = ref('')
const priority = ref<TaskPriority>('none')
const dueDate = ref('')
const projectId = ref('')

const titleInput = useTemplateRef<HTMLInputElement>('titleInput')
const keepEditingButton = useTemplateRef<HTMLButtonElement>('keepEditingButton')

const { data: projects } = useLiveQuery(() => projectRepository.all(), [])

/** Hay datos sin guardar que no se pueden descartar en silencio. */
const hasDraft = computed(
  () =>
    title.value.trim() !== '' ||
    priority.value !== 'none' ||
    dueDate.value !== '' ||
    projectId.value !== '',
)

const timer = useInactivityTimer(IDLE_TIMEOUT_MS, onIdle)

// El error de validación desaparece en cuanto el usuario escribe un título.
watch(title, (value) => {
  if (value.trim()) errorMessage.value = ''
})

function openDrawer() {
  open.value = true
  confirmingDiscard.value = false
  statusMessage.value = ''
  errorMessage.value = ''
  timer.reset()
}

function close() {
  open.value = false
  confirmingDiscard.value = false
  statusMessage.value = ''
  timer.stop()
}

function resetForm() {
  title.value = ''
  priority.value = 'none'
  dueDate.value = ''
  projectId.value = ''
  errorMessage.value = ''
}

async function askDiscard() {
  confirmingDiscard.value = true
  timer.stop()
  await nextTick()
  keepEditingButton.value?.focus()
}

function requestClose() {
  if (hasDraft.value) askDiscard()
  else close()
}

function discard() {
  resetForm()
  close()
}

function keepEditing() {
  confirmingDiscard.value = false
  titleInput.value?.focus()
  timer.reset()
}

/** No se cierra mientras se usa un selector o calendario nativo. */
function isInteractingWithControl() {
  const active = document.activeElement
  return active instanceof HTMLSelectElement || (active as HTMLInputElement)?.type === 'date'
}

function onIdle() {
  if (isInteractingWithControl()) timer.reset()
  else requestClose()
}

function onActivity() {
  if (!confirmingDiscard.value) timer.reset()
}

/** El navegador forzó el cierre (p. ej. Esc repetido): el borrador se conserva. */
function onForcedClose() {
  open.value = false
  confirmingDiscard.value = false
  timer.stop()
}

async function save() {
  errorMessage.value = ''
  try {
    const task = await taskRepository.add({
      title: title.value,
      priority: priority.value,
      dueDate: dueDate.value || null,
      projectId: projectId.value || null,
    })
    resetForm()
    statusMessage.value = `«${task.title}» añadida a Inbox`
  } catch (error) {
    errorMessage.value =
      error instanceof ValidationError ? error.message : 'No se pudo guardar la tarea'
  }
  titleInput.value?.focus()
  timer.reset()
}
</script>

<template>
  <button type="button" class="fab" @click="openDrawer">
    <AppIcon name="plus" />
    <span class="fab-label">Nueva tarea</span>
  </button>

  <AppDrawer :open="open" title="Quick Add" @request-close="requestClose" @closed="onForcedClose">
    <form
      class="quick-add"
      novalidate
      @submit.prevent="save"
      @keydown="onActivity"
      @pointerdown="onActivity"
      @input="onActivity"
      @focusin="onActivity"
    >
      <div class="field">
        <label for="quick-add-title">Tarea</label>
        <input
          id="quick-add-title"
          ref="titleInput"
          v-model="title"
          type="text"
          autocomplete="off"
          enterkeyhint="done"
          placeholder="¿Qué tienes que hacer?"
          autofocus
          :aria-invalid="errorMessage ? 'true' : undefined"
          :aria-describedby="errorMessage ? 'quick-add-error' : undefined"
        />
        <p v-if="errorMessage" id="quick-add-error" class="error">{{ errorMessage }}</p>
      </div>

      <button
        type="button"
        class="options-toggle"
        :aria-expanded="showOptions"
        aria-controls="quick-add-options"
        @click="showOptions = !showOptions"
      >
        {{ showOptions ? 'Ocultar opciones' : 'Más opciones' }}
      </button>

      <div v-show="showOptions" id="quick-add-options" class="options">
        <div class="field">
          <label for="quick-add-priority">Prioridad</label>
          <select id="quick-add-priority" v-model="priority">
            <option v-for="p in TASK_PRIORITIES" :key="p" :value="p">
              {{ PRIORITY_LABELS[p] }}
            </option>
          </select>
        </div>
        <div class="field">
          <label for="quick-add-due">Fecha límite</label>
          <input id="quick-add-due" v-model="dueDate" type="date" />
        </div>
        <div class="field">
          <label for="quick-add-project">Proyecto</label>
          <select id="quick-add-project" v-model="projectId">
            <option value="">Sin proyecto</option>
            <option v-for="p in projects" :key="p.id" :value="p.id">{{ p.name }}</option>
          </select>
        </div>
      </div>

      <div class="actions">
        <button type="submit" class="primary">Añadir</button>
      </div>

      <p role="status" class="status">{{ statusMessage }}</p>

      <div v-if="confirmingDiscard" class="confirm">
        <p id="quick-add-discard-msg">Tienes una tarea sin guardar. ¿Quieres descartarla?</p>
        <div class="confirm-actions">
          <button
            type="button"
            class="danger"
            aria-describedby="quick-add-discard-msg"
            @click="discard"
          >
            Descartar
          </button>
          <button
            ref="keepEditingButton"
            type="button"
            aria-describedby="quick-add-discard-msg"
            @click="keepEditing"
          >
            Seguir editando
          </button>
        </div>
      </div>
    </form>
  </AppDrawer>
</template>

<style scoped>
.fab {
  position: fixed;
  inset-inline-end: var(--space-4);
  inset-block-end: calc(var(--bottom-nav-height) + env(safe-area-inset-bottom) + var(--space-4));
  z-index: var(--z-fab);
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-block-size: 3.5rem;
  min-inline-size: 3.5rem;
  justify-content: center;
  padding: 0 var(--space-4);
  border: 0;
  border-radius: var(--radius-full);
  background-color: var(--color-accent);
  color: var(--color-on-accent);
  font-weight: var(--font-weight-medium);
  box-shadow: var(--shadow-md);

  &:hover {
    box-shadow: var(--shadow-lg);
  }
}

.fab-label {
  /* En móvil solo icono; el texto sigue disponible para lectores de pantalla */
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (width >= 48rem) {
  .fab {
    inset-block-end: var(--space-5);
    inset-inline-end: var(--space-5);
  }

  .fab-label {
    position: static;
    inline-size: auto;
    block-size: auto;
    clip-path: none;
  }
}

.quick-add {
  display: grid;
  gap: var(--space-4);
}

.field {
  display: grid;
  gap: var(--space-1);

  & label {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    color: var(--color-text-muted);
  }

  & :is(input, select) {
    min-block-size: var(--control-height);
    padding-inline: var(--space-3);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-md);
    background-color: var(--color-surface);
  }

  & input[aria-invalid='true'] {
    border-color: var(--color-danger);
  }
}

.error {
  font-size: var(--font-size-sm);
  color: var(--color-danger);
}

.options-toggle {
  justify-self: start;
  padding: var(--space-1) 0;
  border: 0;
  background: transparent;
  color: var(--color-accent);
  font-size: var(--font-size-sm);
  text-decoration: underline;
}

.options {
  display: grid;
  gap: var(--space-3);
}

.actions,
.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
}

:is(.actions, .confirm-actions) button {
  min-block-size: var(--control-height);
  padding-inline: var(--space-4);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background-color: var(--color-surface);
  font-weight: var(--font-weight-medium);

  &.primary {
    border-color: var(--color-accent);
    background-color: var(--color-accent);
    color: var(--color-on-accent);
  }

  &.danger {
    border-color: var(--color-danger);
    color: var(--color-danger);
  }
}

.status {
  min-block-size: 1lh;
  font-size: var(--font-size-sm);
  color: var(--color-success);
}

.confirm {
  display: grid;
  gap: var(--space-3);
  padding: var(--space-3);
  border: 1px solid var(--color-warning);
  border-radius: var(--radius-md);
  background-color: color-mix(in oklch, var(--color-warning) 10%, transparent);
}
</style>
