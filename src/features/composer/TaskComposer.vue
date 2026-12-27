<script setup lang="ts">
/** Captura de tareas: basta con el título; fecha, prioridad y proyecto son opcionales. */
import { computed, ref, useId, useTemplateRef, watch } from 'vue'
import { ValidationError } from '@/domain'
import { projectRepository, taskRepository, useLiveQuery } from '@/data'
import AppIcon from '@/shared/components/AppIcon.vue'
import LineField from '@/shared/components/LineField.vue'
import DateMenu from '@/shared/components/DateMenu.vue'
import { useToday } from '@/shared/composables/useToday'
import { formatRelativeDay } from '@/shared/format'
import ProjectMenu from '@/features/projects/ProjectMenu.vue'
import PriorityMenu from '@/features/tasks/PriorityMenu.vue'
import { lastAddedTask, useTaskDraft } from './useTaskDraft'

const props = defineProps<{
  /** Proyecto preseleccionado (dentro de la vista de un proyecto). */
  defaultProjectId?: string
  /** Muestra siempre las opciones, sin esperar a que se use el campo. */
  expanded?: boolean
}>()

const { draft, hasDraft, clearDraft, pendingSave } = useTaskDraft()
const { progress } = pendingSave
const { data: projects } = useLiveQuery(() => projectRepository.all(), [])
const today = useToday()

const id = useId()
const titleInput = useTemplateRef<InstanceType<typeof LineField>>('titleInput')
const focusWithin = ref(false)
const errorMessage = ref('')
const statusMessage = ref('')

const showOptions = computed(() => props.expanded || focusWithin.value || hasDraft.value)
const projectId = computed({
  get: () => draft.projectId ?? props.defaultProjectId ?? '',
  set: (value) => (draft.projectId = value),
})

watch(
  () => draft.title,
  (value) => {
    if (!value.trim()) return
    errorMessage.value = ''
    statusMessage.value = ''
  },
)

function onFocusOut(event: FocusEvent) {
  const form = event.currentTarget as HTMLElement
  if (form.contains(event.relatedTarget as Node | null)) return
  focusWithin.value = false
  errorMessage.value = ''
}

/** Sin título no hay nada que añadir: el botón se ve desactivado y Enter no hace nada */
const canAdd = computed(() => progress.value === 'idle' && draft.title.trim() !== '')

function save() {
  if (!draft.title.trim()) return
  pendingSave.run(addTask)
}

async function addTask() {
  errorMessage.value = ''
  try {
    const task = await taskRepository.add({
      title: draft.title,
      dueDate: draft.dueDate,
      priority: draft.priority,
      projectId: projectId.value || null,
    })
    clearDraft()
    lastAddedTask.value = task
    const when = task.dueDate ? `para ${formatRelativeDay(task.dueDate, today.value)}` : 'sin fecha'
    statusMessage.value = `«${task.title}» añadida ${when}`
  } catch (error) {
    errorMessage.value =
      error instanceof ValidationError
        ? 'Escribe qué tienes que hacer'
        : 'No se pudo guardar la tarea'
  }
  titleInput.value?.focus()
}
</script>

<template>
  <form
    class="composer"
    novalidate
    @submit.prevent="save"
    @focusin="focusWithin = true"
    @focusout="onFocusOut"
  >
    <div class="main-line">
      <label :for="id" class="visually-hidden">Nueva tarea</label>
      <LineField
        :id="id"
        ref="titleInput"
        v-model="draft.title"
        class="title-input"
        enterkeyhint="done"
        placeholder="¿Qué tienes que hacer?"
        :autofocus="expanded"
        :readonly="progress !== 'idle'"
        :aria-invalid="errorMessage ? 'true' : undefined"
        :aria-describedby="errorMessage ? `${id}-error` : undefined"
      />
      <!-- aria-disabled y no disabled: el botón conserva el foco y no se cierran las opciones -->
      <button type="submit" class="add-button" :aria-disabled="!canAdd">
        <AppIcon name="plus" />
        {{ progress === 'idle' ? 'Añadir' : 'Guardando…' }}
      </button>
    </div>
    <p v-if="errorMessage" :id="`${id}-error`" class="field-error">{{ errorMessage }}</p>

    <p v-if="progress === 'slow'" role="alert" class="field-error">
      El almacenamiento no responde. La tarea sigue aquí y se guardará en cuanto pueda; no cierres
      la aplicación. Cierra otras pestañas de Vinnie si las tienes abiertas.
    </p>

    <div v-show="showOptions" class="options">
      <DateMenu v-model="draft.dueDate" context="la tarea nueva" placeholder="Fecha" variant="chip" />
      <PriorityMenu v-model="draft.priority" variant="chip" />
      <ProjectMenu
        v-if="projects.length"
        :model-value="projectId || null"
        :projects="projects"
        @update:model-value="projectId = $event ?? ''"
      />
    </div>
    <p role="status" class="status">{{ statusMessage }}</p>
  </form>
</template>

<style scoped>
.composer {
  display: grid;
  align-content: start;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-2);
}

/*
 * Campo y botón como dos bloques unidos, igual que la tarjeta de proyecto y sus
 * acciones: mismo material, separados por un hueco fino, esquinas exteriores
 * redondeadas e interiores casi rectas.
 */
.main-line {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: var(--space-1);
}

.title-input,
.add-button {
  background-color: var(--color-field);
  box-shadow: inset 0 0 0 1px var(--field-edge);
}

.add-button {
  background-color: var(--color-surface);
}

/* Mismo alto y radio exterior que los demás campos (.input) */
.title-input {
  padding-inline: var(--space-4);
  border: 0;
  border-radius: var(--radius-field) var(--radius-sm) var(--radius-sm) var(--radius-field);

  &:focus-visible {
    outline-offset: 0;
  }

  &::placeholder {
    color: var(--color-text-muted);
    opacity: 1;
  }
}

.add-button {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding-inline: var(--button-padding-inline);
  border: 0;
  border-radius: var(--radius-sm) var(--radius-field) var(--radius-field) var(--radius-sm);
  color: var(--color-accent-text);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-bold);
  transition: background-color var(--duration-fast) var(--ease-out);

  & .icon {
    stroke-width: 2.75;
  }

  &:hover:not([aria-disabled='true']) {
    background-color: var(--color-surface-hover);
  }

  &:focus-visible {
    outline-offset: 0;
  }

  &[aria-disabled='true'] {
    /* Se atenúa el texto y no el botón, para que el contorno no desaparezca */
    color: color-mix(in oklch, var(--color-text-muted) 60%, transparent);
    cursor: not-allowed;
  }
}

.options {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.status {
  color: var(--color-success);
  font-size: var(--font-size-sm);

  &:empty {
    margin-block-start: calc(-1 * var(--space-2));
  }
}
</style>
