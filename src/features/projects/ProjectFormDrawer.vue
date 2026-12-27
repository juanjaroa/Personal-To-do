<script setup lang="ts">
/** Drawer para crear o editar un proyecto. */
import { computed, reactive, ref, watch } from 'vue'
import { type Project, type ProjectIcon as ProjectIconKey, ValidationError } from '@/domain'
import { projectRepository } from '@/data'
import AppDrawer from '@/shared/components/AppDrawer.vue'
import InlineConfirm from '@/shared/components/InlineConfirm.vue'
import LineField from '@/shared/components/LineField.vue'
import { usePendingSave } from '@/shared/composables/usePendingSave'
import { useToast } from '@/shared/composables/useToast'
import ProjectIcon from './ProjectIcon.vue'
import { PROJECT_COLORS, projectColorAttrs } from './projectColors'
import { PROJECT_ICON_OPTIONS } from './projectIcons'

const props = defineProps<{ open: boolean; project?: Project | null }>()
const emit = defineEmits<{ close: []; saved: [project: Project] }>()

const toast = useToast()
const { progress, run } = usePendingSave()
const form = reactive({ name: '', description: '', color: '', icon: null as ProjectIconKey | null })
const errorMessage = ref('')
const confirmingDiscard = ref(false)

const isEdit = computed(() => !!props.project)

const initial = computed(() => ({
  name: props.project?.name ?? '',
  description: props.project?.description ?? '',
  color: props.project?.color ?? '',
  icon: props.project?.icon ?? null,
}))

const isDirty = computed(
  () =>
    form.name !== initial.value.name ||
    form.description !== initial.value.description ||
    form.color !== initial.value.color ||
    form.icon !== initial.value.icon,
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
  const input = {
    name: form.name,
    description: form.description,
    color: form.color || null,
    icon: form.icon,
  }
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
    tall
    @request-close="requestClose"
    @closed="emit('close')"
  >
    <form class="project-form" novalidate @submit.prevent="save">
      <div class="field name-field">
        <!-- Vista previa del color y el icono elegidos -->
        <span class="preview" v-bind="projectColorAttrs(form.color || null)">
          <ProjectIcon :icon="form.icon" tile size="lg" />
        </span>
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

      <div class="field description">
        <label for="project-description">Descripción</label>
        <textarea
          id="project-description"
          v-model="form.description"
          class="input"
          rows="2"
        ></textarea>
      </div>

      <fieldset class="choices colors">
        <legend>Color</legend>
        <label class="swatch" title="Sin color">
          <input v-model="form.color" type="radio" name="project-color" value="" />
          <span class="swatch-color none" aria-hidden="true"></span>
          <span class="visually-hidden">Sin color</span>
        </label>
        <label v-for="c in PROJECT_COLORS" :key="c.value" class="swatch" :title="c.name">
          <input v-model="form.color" type="radio" name="project-color" :value="c.value" />
          <span class="swatch-color" :data-project-color="c.key" aria-hidden="true"></span>
          <span class="visually-hidden">{{ c.name }}</span>
        </label>
      </fieldset>

      <fieldset class="choices icons" v-bind="projectColorAttrs(form.color || null)">
        <legend>Icono</legend>
        <label
          v-for="option in PROJECT_ICON_OPTIONS"
          :key="option.key"
          class="icon-choice"
          :title="option.name"
        >
          <input
            type="radio"
            name="project-icon"
            :value="option.key"
            :checked="(form.icon ?? 'carpeta') === option.key"
            @change="form.icon = option.key"
          />
          <component :is="option.component" class="glyph" aria-hidden="true" />
          <span class="visually-hidden">{{ option.name }}</span>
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

      <div v-else class="button-row form-actions">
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
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

/* La descripción crece con el alto libre, hasta un tope; las acciones van al final */
.description {
  flex: 1 1 auto;
  max-block-size: 9rem;
  grid-template-rows: auto minmax(4rem, 1fr);

  & textarea {
    resize: none;
  }
}

.form-actions {
  margin-block-start: auto;
}

/* El mosaico del proyecto, junto al nombre */
.name-field {
  grid-template-columns: auto minmax(0, 1fr);
  column-gap: var(--space-3);

  & > .field-error {
    grid-column: 2;
  }
}

.preview {
  display: grid;
  grid-row: 1 / 3;
  align-items: end;
}

/*
 * Rejillas de color e icono: la primera columna empieza en el borde izquierdo
 * del contenido y la última termina en el derecho, como los campos y botones.
 */
.choices {
  /* Con ratón, más juntos: el formulario cabe sin desplazar */
  --choice-size: 2.25rem;
  display: grid;
  grid-template-columns: repeat(auto-fill, var(--choice-size));
  justify-content: space-between;
  gap: var(--space-1);
  margin: 0;
  padding: 0;
  border: 0;

  & legend {
    margin-block-end: var(--space-2);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    color: var(--color-text-muted);
  }

  & input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }

  & label:has(:focus-visible) {
    outline: var(--focus-ring);
    outline-offset: 2px;
  }
}

/* Círculos de color: el elegido lleva un anillo del color de acento */
/* «Sin color» y los 7 colores caben en una fila en un móvil */
.colors {
  --choice-size: 2.375rem;
  column-gap: 0;
}

@media (pointer: coarse) {
  .icons {
    --choice-size: var(--tap-target-min);
  }
}

.swatch {
  display: grid;
  place-items: center;
  inline-size: var(--choice-size);
  block-size: var(--choice-size);
  border-radius: var(--radius-full);

  &:has(:checked) {
    box-shadow: 0 0 0 2px var(--color-accent);
  }
}

.swatch-color {
  inline-size: 2rem;
  block-size: 2rem;
  border-radius: var(--radius-full);
  background-color: var(--project-color);

  /* «Sin color»: círculo neutro oscuro, como el negro de la referencia */
  &.none {
    background-color: oklch(18% 0 0);
    box-shadow: inset 0 0 0 1px var(--color-border-strong);
  }
}

/* Rejilla de iconos: el elegido, en un mosaico del color del proyecto */
.icon-choice {
  display: grid;
  place-items: center;
  inline-size: var(--choice-size);
  block-size: var(--choice-size);
  border-radius: var(--radius-md);
  color: var(--color-text);

  &:hover {
    background-color: var(--color-surface-hover);
  }

  &:has(:checked) {
    /* Igual que el mosaico de ProjectIcon */
    background-color: oklch(from var(--project-color, var(--color-text-muted)) max(l, 0.76) c h);
    color: oklch(from var(--project-color, var(--color-text-muted)) var(--project-tile-ink-l) c h);
  }

  & .glyph {
    inline-size: 1.375rem;
    block-size: 1.375rem;
  }
}
</style>
