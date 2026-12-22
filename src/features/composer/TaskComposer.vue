<script setup lang="ts">
/** Captura de tareas: basta con el título; fecha, prioridad y proyecto son opcionales. */
import { computed, ref, useId, useTemplateRef, watch } from 'vue'
import { TASK_PRIORITIES, ValidationError } from '@/domain'
import { projectRepository, taskRepository, useLiveQuery } from '@/data'
import LineField from '@/shared/components/LineField.vue'
import DateMenu from '@/shared/components/DateMenu.vue'
import { useToday } from '@/shared/composables/useToday'
import { formatRelativeDay } from '@/shared/format'
import { PRIORITY_LABELS } from '@/shared/labels'
import ProjectMenu from '@/features/projects/ProjectMenu.vue'
import { useTaskDraft } from './useTaskDraft'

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

const save = () => pendingSave.run(addTask)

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
      <button type="submit" class="btn btn-primary" :aria-disabled="progress !== 'idle'">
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
      <select v-model="draft.priority" class="chip-select" aria-label="Prioridad">
        <option v-for="p in TASK_PRIORITIES" :key="p" :value="p">
          {{ p === 'none' ? 'Prioridad' : PRIORITY_LABELS[p] }}
        </option>
      </select>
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
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-2);
}

.main-line {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1);
  /* Píldora: medio alto del campo más el relleno */
  border-radius: calc(1.375rem + var(--space-1));
  background-color: var(--color-field);
  transition:
    background-color var(--duration-fast) var(--ease-out),
    box-shadow var(--duration-fast) var(--ease-out);

  &:has(.title-input:focus) {
    background-color: var(--color-field-focus);
    box-shadow: 0 0 0 2px var(--color-focus-soft);
  }
}

.title-input {
  flex: 1;
  min-inline-size: 0;
  --line-field-height: 2.75rem;
  padding-inline: var(--space-3);
  border: 0;
  background: transparent;

  /* El foco se indica en el contenedor */
  &:focus-visible {
    outline: none;
  }

  &::placeholder {
    color: var(--color-text-muted);
    opacity: 1;
  }
}

.options {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

/* Misma flecha y hueco que el selector de proyecto */
.chip-select {
  min-block-size: 2.25rem;
  max-inline-size: 12rem;
  padding-inline: var(--space-3) calc(var(--space-3) + 1.25em + var(--space-2));
  border: 0;
  appearance: none;
  background-image: var(--select-chevron);
  background-repeat: no-repeat;
  background-position: right var(--space-3) center;
  background-size: 1.25em;
  border-radius: var(--radius-control);
  background-color: var(--color-field);
  font-size: var(--font-size-sm);
  text-overflow: ellipsis;

  &:hover {
    background-color: var(--color-surface-hover);
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px var(--color-focus-soft);
  }
}

.status {
  color: var(--color-success);
  font-size: var(--font-size-sm);

  &:empty {
    margin-block-start: calc(-1 * var(--space-2));
  }
}
</style>
