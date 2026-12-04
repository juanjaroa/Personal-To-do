<script setup lang="ts">
import { computed, reactive, ref, useTemplateRef, watch } from 'vue'
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type Task,
  type TaskChanges,
  type TaskPriority,
  type TaskStatus,
  ValidationError,
} from '@/domain'
import { projectRepository, taskRepository, useLiveQuery } from '@/data'
import AppDrawer from '@/shared/components/AppDrawer.vue'
import InlineConfirm from '@/shared/components/InlineConfirm.vue'
import { useAutoGrow } from '@/shared/composables/useAutoGrow'
import { useToast } from '@/shared/composables/useToast'
import { formatDateTime } from '@/shared/format'
import { PRIORITY_LABELS, STATUS_LABELS } from '@/shared/labels'
import { useTaskDetail } from './useTaskDetail'

const { openTaskId, closeTask } = useTaskDetail()
const toast = useToast()

const { data: projects } = useLiveQuery(() => projectRepository.all(), [])

/** Copia de la tarea al abrir; el formulario se compara con ella. */
const task = ref<Task | null>(null)
const form = reactive({
  title: '',
  notes: '',
  status: 'pending' as TaskStatus,
  priority: 'none' as TaskPriority,
  dueDate: '',
  projectId: '',
})
const errorMessage = ref('')
const confirming = ref<'discard' | 'delete' | null>(null)

const open = computed(() => openTaskId.value !== null && task.value !== null)

function loadForm(source: Task) {
  form.title = source.title
  form.notes = source.notes
  form.status = source.status
  form.priority = source.priority
  form.dueDate = source.dueDate ?? ''
  form.projectId = source.projectId ?? ''
  errorMessage.value = ''
  confirming.value = null
}

/** Solo los campos modificados: base para la futura fusión por campo. */
const changes = computed<TaskChanges>(() => {
  const t = task.value
  if (!t) return {}
  const result: TaskChanges = {}
  if (form.title !== t.title) result.title = form.title
  if (form.notes !== t.notes) result.notes = form.notes
  if (form.status !== t.status) result.status = form.status
  if (form.priority !== t.priority) result.priority = form.priority
  if ((form.dueDate || null) !== t.dueDate) result.dueDate = form.dueDate || null
  if ((form.projectId || null) !== t.projectId) result.projectId = form.projectId || null
  return result
})
const isDirty = computed(() => Object.keys(changes.value).length > 0)

/** Notas: 2 líneas de inicio, crecen hasta 6 y después hacen scroll. */
const notesInput = useTemplateRef<HTMLTextAreaElement>('notesInput')
const notesAutoGrow = useAutoGrow(notesInput, () => form.notes, { minRows: 2, maxRows: 6 })

watch(openTaskId, async (id) => {
  if (!id) return
  // Si se cerró a la fuerza con cambios pendientes, se conserva el borrador.
  if (task.value?.id === id && isDirty.value) return
  const found = await taskRepository.get(id)
  if (!found) {
    closeTask()
    return
  }
  task.value = found
  loadForm(found)
  notesAutoGrow.reset()
})

watch(
  () => form.title,
  (value) => {
    if (value.trim()) errorMessage.value = ''
  },
)

function close() {
  confirming.value = null
  closeTask()
}

function requestClose() {
  if (isDirty.value) confirming.value = 'discard'
  else close()
}

function discard() {
  if (task.value) loadForm(task.value)
  close()
}

async function save() {
  const t = task.value
  if (!t) return
  if (!isDirty.value) {
    close()
    return
  }
  try {
    task.value = await taskRepository.update(t.id, changes.value)
    close()
  } catch (error) {
    errorMessage.value =
      error instanceof ValidationError ? error.message : 'No se pudieron guardar los cambios'
  }
}

async function confirmFromInbox() {
  if (!task.value) return
  task.value = await taskRepository.confirm(task.value.id)
}

/** Archiva guardando también los cambios pendientes del formulario. */
async function archive() {
  const t = task.value
  if (!t) return
  try {
    task.value = await taskRepository.update(t.id, { ...changes.value, status: 'archived' })
    toast.show(`«${task.value.title}» archivada`)
    close()
  } catch (error) {
    errorMessage.value =
      error instanceof ValidationError ? error.message : 'No se pudo archivar la tarea'
  }
}

async function remove() {
  if (!task.value) return
  await taskRepository.remove(task.value.id)
  task.value = null
  close()
}
</script>

<template>
  <AppDrawer
    :open="open"
    title="Detalle de tarea"
    @request-close="requestClose"
    @closed="closeTask"
  >
    <form v-if="task" class="task-form" novalidate @submit.prevent="save">
      <div v-if="task.location === 'inbox'" class="inbox-notice">
        <p>Esta tarea está en Inbox, pendiente de organizar.</p>
        <button type="button" class="btn" @click="confirmFromInbox">Mover a Overview</button>
      </div>

      <div class="field">
        <label for="task-title">Título</label>
        <input
          id="task-title"
          v-model="form.title"
          type="text"
          class="input"
          autocomplete="off"
          :aria-invalid="errorMessage ? 'true' : undefined"
          :aria-describedby="errorMessage ? 'task-error' : undefined"
        />
        <p v-if="errorMessage" id="task-error" class="field-error">{{ errorMessage }}</p>
      </div>

      <div class="field">
        <label for="task-notes">Notas</label>
        <textarea
          id="task-notes"
          ref="notesInput"
          v-model="form.notes"
          class="input"
          rows="2"
        ></textarea>
      </div>

      <div class="field-group">
        <div class="field">
          <label for="task-project">Proyecto</label>
          <select id="task-project" v-model="form.projectId" class="input">
            <option value="">Sin proyecto</option>
            <option v-for="p in projects" :key="p.id" :value="p.id">{{ p.name }}</option>
          </select>
        </div>
        <div class="field">
          <label for="task-priority">Prioridad</label>
          <select id="task-priority" v-model="form.priority" class="input">
            <option v-for="p in TASK_PRIORITIES" :key="p" :value="p">
              {{ PRIORITY_LABELS[p] }}
            </option>
          </select>
        </div>
      </div>
      <div class="field-group">
        <div class="field">
          <label for="task-due">Fecha límite</label>
          <input id="task-due" v-model="form.dueDate" type="date" class="input" />
        </div>
        <div class="field">
          <label for="task-status">Estado</label>
          <select id="task-status" v-model="form.status" class="input">
            <option v-for="s in TASK_STATUSES" :key="s" :value="s">{{ STATUS_LABELS[s] }}</option>
          </select>
        </div>
      </div>

      <dl class="meta">
        <div>
          <dt>Creada</dt>
          <dd>{{ formatDateTime(task.createdAt) }}</dd>
        </div>
        <div>
          <dt>Última modificación</dt>
          <dd>{{ formatDateTime(task.updatedAt) }}</dd>
        </div>
      </dl>

      <InlineConfirm
        v-if="confirming === 'discard'"
        confirm-label="Descartar cambios"
        cancel-label="Seguir editando"
        @confirm="discard"
        @cancel="confirming = null"
      >
        Tienes cambios sin guardar. ¿Quieres descartarlos?
      </InlineConfirm>

      <InlineConfirm
        v-else-if="confirming === 'delete'"
        confirm-label="Eliminar"
        @confirm="remove"
        @cancel="confirming = null"
      >
        ¿Eliminar esta tarea?
      </InlineConfirm>

      <div v-else class="footer">
        <div class="button-row">
          <button type="button" class="btn btn-danger" @click="confirming = 'delete'">Eliminar</button>
          <button v-if="task.status !== 'archived'" type="button" class="btn" @click="archive">
            Archivar
          </button>
        </div>
        <div class="button-row">
          <button type="button" class="btn" @click="requestClose">Cancelar</button>
          <button type="submit" class="btn btn-primary">Guardar</button>
        </div>
      </div>
    </form>
  </AppDrawer>
</template>

<style scoped>
.task-form {
  display: grid;
  gap: var(--space-4);
}

.inbox-notice {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: var(--space-3);
  border-radius: var(--radius-md);
  background-color: color-mix(in oklch, var(--color-accent) 10%, transparent);
  font-size: var(--font-size-sm);
}

/* Una fecha por línea, con su etiqueta delante */
.meta {
  display: grid;
  gap: var(--space-1);
  margin: 0;

  & > div {
    display: flex;
    flex-wrap: wrap;
    gap: 0 var(--space-2);
  }

  & dt::after {
    content: ':';
  }

  font-size: var(--font-size-sm);
  color: var(--color-text-muted);

  & dd {
    margin: 0;
    color: var(--color-text);
  }
}

.footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--space-2);
}
</style>
