<script setup lang="ts">
/** Drawer para crear o editar un proyecto. */
import { computed, reactive, ref, watch } from 'vue'
import { type Project, ValidationError } from '@/domain'
import { projectRepository } from '@/data'
import AppDrawer from '@/shared/components/AppDrawer.vue'
import InlineConfirm from '@/shared/components/InlineConfirm.vue'
import LineField from '@/shared/components/LineField.vue'
import { usePendingSave } from '@/shared/composables/usePendingSave'
import { useToast } from '@/shared/composables/useToast'
import { PROJECT_COLORS } from './projectColors'

const props = defineProps<{ open: boolean; project?: Project | null }>()
const emit = defineEmits<{ close: []; saved: [project: Project] }>()

const toast = useToast()
const { progress, run } = usePendingSave()
const form = reactive({ name: '', description: '', color: '' })
const errorMessage = ref('')
const confirmingDiscard = ref(false)

const isEdit = computed(() => !!props.project)

const initial = computed(() => ({
  name: props.project?.name ?? '',
  description: props.project?.description ?? '',
  color: props.project?.color ?? '',
}))

const isDirty = computed(
  () =>
    form.name !== initial.value.name ||
    form.description !== initial.value.description ||
    form.color !== initial.value.color,
)

watch(
  () => props.open,
  (open) => {
    if (!open) return
    Object.assign(form, initial.value)
    errorMessage.value = ''
    confirmingDiscard.value = false
  },
  { immediate: true },
)

watch(
  () => form.name,
  (value) => {
    if (value.trim()) errorMessage.value = ''
  },
)

function requestClose() {
  if (isDirty.value) confirmingDiscard.value = true
  else emit('close')
}

const save = () => run(saveProject)

async function saveProject() {
  const input = { name: form.name, description: form.description, color: form.color || null }
  try {
    const saved = props.project
      ? await projectRepository.update(props.project.id, input)
      : await projectRepository.add(input)
    toast.show(isEdit.value ? 'Proyecto actualizado' : `Proyecto «${saved.name}» creado`)
    emit('saved', saved)
    emit('close')
  } catch (error) {
    errorMessage.value =
      error instanceof ValidationError ? error.message : 'No se pudo guardar el proyecto'
  }
}
</script>

<template>
  <AppDrawer
    :open="open"
    :title="isEdit ? 'Editar proyecto' : 'Nuevo proyecto'"
    @request-close="requestClose"
    @closed="emit('close')"
  >
    <form class="project-form" novalidate @submit.prevent="save">
      <div class="field">
        <label for="project-name">Nombre</label>
        <LineField
          id="project-name"
          v-model="form.name"
          class="input"
          autofocus
          :aria-invalid="errorMessage ? 'true' : undefined"
          :aria-describedby="errorMessage ? 'project-error' : undefined"
        />
        <p v-if="errorMessage" id="project-error" class="field-error">{{ errorMessage }}</p>
      </div>

      <div class="field">
        <label for="project-description">Descripción</label>
        <textarea
          id="project-description"
          v-model="form.description"
          class="input"
          rows="3"
        ></textarea>
      </div>

      <fieldset class="colors">
        <legend>Color</legend>
        <label class="swatch">
          <input v-model="form.color" type="radio" name="project-color" value="" />
          <span class="swatch-color none" aria-hidden="true"></span>
          <span>Sin color</span>
        </label>
        <label v-for="c in PROJECT_COLORS" :key="c.value" class="swatch">
          <input v-model="form.color" type="radio" name="project-color" :value="c.value" />
          <span class="swatch-color" :data-project-color="c.key" aria-hidden="true"></span>
          <span>{{ c.name }}</span>
        </label>
      </fieldset>

      <p v-if="progress === 'slow'" role="alert" class="field-error">
        El almacenamiento no responde. El proyecto se guardará en cuanto pueda; no cierres la
        aplicación. Cierra otras pestañas de Vinnie si las tienes abiertas.
      </p>

      <InlineConfirm
        v-if="confirmingDiscard"
        confirm-label="Descartar"
        cancel-label="Seguir editando"
        @confirm="emit('close')"
        @cancel="confirmingDiscard = false"
      >
        Tienes cambios sin guardar. ¿Quieres descartarlos?
      </InlineConfirm>

      <div v-else class="button-row">
        <button type="button" class="btn" @click="requestClose">Cancelar</button>
        <button type="submit" class="btn btn-primary" :aria-disabled="progress !== 'idle'">
          {{ progress !== 'idle' ? 'Guardando…' : isEdit ? 'Guardar' : 'Crear proyecto' }}
        </button>
      </div>
    </form>
  </AppDrawer>
</template>

<style scoped>
.project-form {
  display: grid;
  gap: var(--space-4);
}

.colors {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(7.5rem, 1fr));
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  border: 0;

  & legend {
    margin-block-end: var(--space-2);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    color: var(--color-text-muted);
  }
}

.swatch {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-block-size: var(--control-height);
  padding-inline: var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  font-size: var(--font-size-sm);

  &:has(:checked) {
    border-color: var(--color-accent);
    box-shadow: inset 0 0 0 1px var(--color-accent);
    font-weight: var(--font-weight-medium);
  }

  &:has(:focus-visible) {
    outline: 2px solid var(--color-focus);
    outline-offset: 2px;
  }

  & input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }
}

.swatch-color {
  inline-size: 1rem;
  block-size: 1rem;
  background-color: var(--project-color);
  flex-shrink: 0;
  border-radius: var(--radius-full);

  &.none {
    border: 1px dashed var(--color-border-strong);
  }
}
</style>
