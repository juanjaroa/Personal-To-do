<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue'
import { DEFAULT_STATUS, TASK_PRIORITIES, type TaskPriority, type TaskStatus, ValidationError } from '@/domain'
import { projectRepository, taskRepository, useLiveQuery } from '@/data'
import AppDrawer from '@/shared/components/AppDrawer.vue'
import AppIcon from '@/shared/components/AppIcon.vue'
import InlineConfirm from '@/shared/components/InlineConfirm.vue'
import { useAutoGrow } from '@/shared/composables/useAutoGrow'
import { useInactivityTimer } from '@/shared/composables/useInactivityTimer'
import { PRIORITY_LABELS, STATUS_LABELS } from '@/shared/labels'

/** Spec 5.8: cierre automático tras 15 s de inactividad. */
const IDLE_TIMEOUT_MS = 15_000

/** Al crear solo tiene sentido empezar pendiente o ya en curso. */
const CREATE_STATUSES: readonly TaskStatus[] = ['pending', 'in_progress']

const open = ref(false)
const showOptions = ref(false)
const confirmingDiscard = ref(false)
const errorMessage = ref('')
const statusMessage = ref('')

const title = ref('')
const notes = ref('')
const status = ref<TaskStatus>(DEFAULT_STATUS)
const priority = ref<TaskPriority>('none')
const dueDate = ref('')
const projectId = ref('')

const titleInput = useTemplateRef<HTMLInputElement>('titleInput')
const notesInput = useTemplateRef<HTMLTextAreaElement>('notesInput')
const notesAutoGrow = useAutoGrow(notesInput, notes, { minRows: 2, maxRows: 6 })

const { data: projects } = useLiveQuery(() => projectRepository.all(), [])

/** Hay datos sin guardar que no se pueden descartar en silencio. */
const hasDraft = computed(
  () =>
    title.value.trim() !== '' ||
    notes.value.trim() !== '' ||
    status.value !== DEFAULT_STATUS ||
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
  notesAutoGrow.reset()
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
  notes.value = ''
  status.value = DEFAULT_STATUS
  priority.value = 'none'
  dueDate.value = ''
  projectId.value = ''
  errorMessage.value = ''
}

function askDiscard() {
  confirmingDiscard.value = true
  timer.stop()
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
      notes: notes.value,
      status: status.value,
      priority: priority.value,
      dueDate: dueDate.value || null,
      projectId: projectId.value || null,
    })
    resetForm()
    statusMessage.value = `«${task.title}» añadida a ${task.location === 'inbox' ? 'Inbox' : 'Overview'}`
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
          class="input"
          autofocus
          :aria-invalid="errorMessage ? 'true' : undefined"
          :aria-describedby="errorMessage ? 'quick-add-error' : undefined"
        />
        <p v-if="errorMessage" id="quick-add-error" class="field-error">{{ errorMessage }}</p>
      </div>

      <button
        type="button"
        class="btn-link options-toggle"
        :aria-expanded="showOptions"
        aria-controls="quick-add-options"
        @click="showOptions = !showOptions"
      >
        {{ showOptions ? 'Ocultar opciones' : 'Más opciones' }}
      </button>

      <div v-show="showOptions" id="quick-add-options" class="options">
        <div class="field">
          <label for="quick-add-notes">Notas</label>
          <textarea
            id="quick-add-notes"
            ref="notesInput"
            v-model="notes"
            class="input"
            rows="2"
          ></textarea>
        </div>
        <div class="field-group">
          <div class="field">
            <label for="quick-add-status">Estado</label>
            <select id="quick-add-status" v-model="status" class="input">
              <option v-for="s in CREATE_STATUSES" :key="s" :value="s">{{ STATUS_LABELS[s] }}</option>
            </select>
          </div>
          <div class="field">
            <label for="quick-add-priority">Prioridad</label>
            <select id="quick-add-priority" v-model="priority" class="input">
              <option v-for="p in TASK_PRIORITIES" :key="p" :value="p">
                {{ PRIORITY_LABELS[p] }}
              </option>
            </select>
          </div>
        </div>
        <div class="field-group">
          <div class="field">
            <label for="quick-add-due">Fecha límite</label>
            <input id="quick-add-due" v-model="dueDate" type="date" class="input" />
          </div>
          <div class="field">
            <label for="quick-add-project">Proyecto</label>
            <select id="quick-add-project" v-model="projectId" class="input">
              <option value="">Sin proyecto</option>
              <option v-for="p in projects" :key="p.id" :value="p.id">{{ p.name }}</option>
            </select>
          </div>
        </div>
      </div>

      <div class="button-row">
        <button type="submit" class="btn btn-primary">Añadir</button>
      </div>

      <p role="status" class="status">{{ statusMessage }}</p>

      <InlineConfirm
        v-if="confirmingDiscard"
        confirm-label="Descartar"
        cancel-label="Seguir editando"
        @confirm="discard"
        @cancel="keepEditing"
      >
        Tienes una tarea sin guardar. ¿Quieres descartarla?
      </InlineConfirm>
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

.options-toggle {
  justify-self: start;
}

.options {
  display: grid;
  gap: var(--space-3);
}

/* Dos campos por fila mientras quepan; en pantallas estrechas se apilan */
.field-group {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  gap: var(--space-3);

  & .input {
    min-inline-size: 0;
  }
}

.status {
  min-block-size: 1lh;
  font-size: var(--font-size-sm);
  color: var(--color-success);
}
</style>
