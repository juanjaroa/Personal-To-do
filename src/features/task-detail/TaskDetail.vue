<script setup lang="ts">
/**
 * Detalle de una tarea. Todo se guarda solo: los textos al salir del campo o al
 * cerrar, y el resto de campos en cuanto cambian.
 */
import { computed, onBeforeUnmount, onMounted, reactive, ref, shallowRef, watch } from 'vue'
import { isActive, type Task, type TaskChanges } from '@/domain'
import { projectRepository, taskRepository, useLiveQuery } from '@/data'
import AppDrawer from '@/shared/components/AppDrawer.vue'
import AppIcon from '@/shared/components/AppIcon.vue'
import DateMenu from '@/shared/components/DateMenu.vue'
import LineField from '@/shared/components/LineField.vue'
import { formatDateTime } from '@/shared/format'
import ProjectMenu from '@/features/projects/ProjectMenu.vue'
import PriorityMenu from '@/features/tasks/PriorityMenu.vue'
import { useTaskActions } from '@/features/tasks/useTaskActions'
import { useTaskDetail } from './useTaskDetail'

const { openTaskId, closeTask } = useTaskDetail()
const { complete, reactivate, archive, remove } = useTaskActions()

const { data: projects } = useLiveQuery(() => projectRepository.all(), [])
const { data: liveTask, loading } = useLiveQuery(
  () => (openTaskId.value ? taskRepository.get(openTaskId.value) : undefined),
  undefined,
  openTaskId,
)

/** Última tarea mostrada: se mantiene durante la animación de cierre. */
const task = shallowRef<Task | null>(null)
const open = computed(() => openTaskId.value !== null && task.value?.id === openTaskId.value)

/** Textos en edición y su último valor guardado. */
const form = reactive({ title: '', notes: '' })
const saved = { title: '', notes: '' }
const errorMessage = ref('')

watch([liveTask, loading], () => {
  const id = openTaskId.value
  const current = liveTask.value
  if (!id) return
  if (current?.id === id) {
    const isOther = task.value?.id !== id
    task.value = current
    // Un cambio externo no pisa lo que se está escribiendo.
    if (isOther || form.title === saved.title) form.title = current.title
    if (isOther || form.notes === saved.notes) form.notes = current.notes
    saved.title = current.title
    saved.notes = current.notes
  } else if (!loading.value && !current) {
    closeTask() // Ya no existe
  }
})

watch(openTaskId, () => (errorMessage.value = ''))
watch(
  () => form.title,
  (value) => {
    if (value.trim()) errorMessage.value = ''
  },
)

async function update(changes: TaskChanges) {
  if (!task.value) return false
  const slow = setTimeout(() => {
    errorMessage.value = 'El almacenamiento no responde. Cierra otras pestañas de Vinnie.'
  }, 3000)
  try {
    await taskRepository.update(task.value.id, changes)
    errorMessage.value = ''
    return true
  } catch {
    errorMessage.value = 'No se pudo guardar el cambio. Inténtalo de nuevo.'
    return false
  } finally {
    clearTimeout(slow)
  }
}

/** Guarda los textos modificados. Un título vacío nunca se guarda. */
async function saveTexts() {
  const changes: TaskChanges = {}
  const title = form.title.trim()
  if (title && title !== saved.title) changes.title = title
  if (form.notes !== saved.notes) changes.notes = form.notes
  if (Object.keys(changes).length === 0) return true

  const previous = { ...saved }
  Object.assign(saved, changes)
  if (changes.title) form.title = changes.title
  const ok = await update(changes)
  if (!ok) Object.assign(saved, previous)
  return ok
}

function onTitleBlur() {
  if (!form.title.trim()) errorMessage.value = 'El título no puede quedar vacío'
  else saveTexts()
}

async function close() {
  if (!(await saveTexts())) return
  // Con el título vacío se conserva el anterior.
  if (!form.title.trim()) form.title = saved.title
  closeTask()
}

/** Guarda lo pendiente, cierra y ejecuta una acción que se puede deshacer desde el aviso. */
async function closeAnd(action: (task: Task) => unknown) {
  const current = task.value
  if (!current) return
  await close()
  if (openTaskId.value === null) action({ ...current, title: saved.title })
}

/** En móvil el sistema puede cerrar la app en segundo plano sin más avisos. */
function onHidden() {
  if (open.value && document.visibilityState === 'hidden') saveTexts()
}
onMounted(() => document.addEventListener('visibilitychange', onHidden))
onBeforeUnmount(() => document.removeEventListener('visibilitychange', onHidden))
</script>

<template>
  <AppDrawer :open="open" title="Detalle de la tarea" tall @request-close="close" @closed="close">
    <form v-if="task" class="task-form" novalidate @submit.prevent="close">
      <div class="field">
        <label for="task-title" class="visually-hidden">Tarea</label>
        <LineField
          id="task-title"
          v-model="form.title"
          class="input title-input"
          enterkeyhint="done"
          :aria-invalid="errorMessage ? 'true' : undefined"
          :aria-describedby="errorMessage ? 'task-error' : undefined"
          @blur="onTitleBlur"
        />
        <p v-if="errorMessage" id="task-error" role="alert" class="field-error">{{ errorMessage }}</p>
      </div>

      <div class="state-actions">
        <template v-if="isActive(task)">
          <button type="button" class="btn btn-primary" @click="closeAnd(complete)">
            <AppIcon name="check" />
            Marcar como hecha
          </button>
          <button
            type="button"
            class="btn btn-toggle"
            :aria-pressed="task.status === 'in_progress'"
            @click="update({ status: task.status === 'in_progress' ? 'pending' : 'in_progress' })"
          >
            En curso
          </button>
        </template>
        <template v-else>
          <p class="state">
            {{ task.status === 'completed' ? 'Esta tarea está hecha.' : 'Esta tarea está archivada.' }}
          </p>
          <button type="button" class="btn" @click="closeAnd(reactivate)">Reactivar</button>
        </template>
      </div>

      <div class="properties">
        <DateMenu
          :model-value="task.dueDate"
          :context="task.title"
          placeholder="Sin fecha"
          variant="chip"
          @update:model-value="update({ dueDate: $event })"
        />

        <PriorityMenu
          variant="chip"
          :model-value="task.priority"
          @update:model-value="update({ priority: $event })"
        />
        <ProjectMenu
          id="task-project"
          :model-value="task.projectId"
          :projects="projects"
          @update:model-value="update({ projectId: $event })"
        />
      </div>

      <div class="field notes">
        <label for="task-notes">Notas</label>
        <textarea
          id="task-notes"
          v-model="form.notes"
          class="input"
          rows="3"
          @blur="saveTexts"
        ></textarea>
      </div>

      <footer class="footer">
        <p class="meta">
          Los cambios se guardan solos. Creada el {{ formatDateTime(task.createdAt) }}.
        </p>
        <div class="footer-actions">
          <button
            v-if="task.status !== 'archived'"
            type="button"
            class="btn btn-quiet"
            @click="closeAnd(archive)"
          >
            Archivar
          </button>
          <button type="button" class="btn btn-quiet btn-danger" @click="closeAnd(remove)">
            Eliminar
          </button>
        </div>
      </footer>
    </form>
  </AppDrawer>
</template>

<style scoped>
.task-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.title-input {
  --line-field-height: 3rem;
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-medium);
}

.state-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);

  /* Los dos botones caben en una línea en un móvil */
  & .btn {
    padding-inline: var(--space-4);
  }
}

.state {
  margin-inline-end: auto;
  color: var(--color-text-muted);
}

/*
 * Fecha, prioridad y proyecto en una línea, como en el composer. El proyecto usa
 * el hueco que queda y recorta su nombre; si no caben, baja a otra línea.
 */
.properties {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);

  & :deep(#task-project) {
    flex: 1 1 8rem;
    max-inline-size: none;
  }
}

/* Las notas ocupan el alto libre; si son largas, se desplazan ellas y no el drawer */
.notes {
  flex: 1;
  grid-template-rows: auto minmax(6rem, 1fr);

  & textarea {
    resize: none;
  }
}

.footer {
  display: grid;
  gap: var(--space-3);
  padding-block-start: var(--space-4);
  border-block-start: 1px solid var(--color-border);
}

.footer-actions {
  display: flex;
  justify-content: space-between;
  gap: var(--space-2);
  /* «Archivar» es discreto: su texto, no su caja, se alinea con el contenido */
  margin-inline-start: calc(-1 * var(--button-padding-inline));
}

.meta {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
</style>
