<script setup lang="ts">
/**
 * Papelera (Ajustes > Datos): tareas y proyectos eliminados, que se pueden
 * restaurar durante 30 días o eliminar definitivamente. Un proyecto se restaura
 * o se borra junto con las tareas que se eliminaron con él.
 */
import { computed, ref } from 'vue'
import { trashRepository, useLiveQuery } from '@/data'
import { TRASH_RETENTION_DAYS, trashDaysLeft } from '@/domain'
import ProjectIcon from '@/features/projects/ProjectIcon.vue'
import { projectColorAttrs } from '@/features/projects/projectColors'
import InlineConfirm from '@/shared/components/InlineConfirm.vue'
import PageView from '@/shared/components/PageView.vue'
import { useToast } from '@/shared/composables/useToast'

const toast = useToast()
const { data: trash, loading } = useLiveQuery(() => trashRepository.list(), {
  projects: [],
  tasks: [],
})
const isEmpty = computed(() => !trash.value.projects.length && !trash.value.tasks.length)

/** Elemento cuya eliminación definitiva se está confirmando ('vaciar' para todo). */
const confirming = ref<string | null>(null)

function expiry(deletedAt: string | null): string {
  const days = trashDaysLeft(deletedAt ?? '')
  if (days <= 1) return 'Se borrará definitivamente mañana'
  return `Se borrará definitivamente en ${days} días`
}

const tasksLabel = (n: number) => (n === 1 ? 'con 1 tarea' : `con ${n} tareas`)

async function run(action: () => Promise<unknown>, done: string, failed: string) {
  confirming.value = null
  try {
    await action()
    toast.show(done)
  } catch {
    toast.show(failed, 'error')
  }
}
</script>

<template>
  <PageView title="Papelera">
    <template #before-title>
      <RouterLink :to="{ name: 'settings' }" class="back">
        <span aria-hidden="true">←</span> Ajustes
      </RouterLink>
    </template>
    <template v-if="!isEmpty" #actions>
      <button type="button" class="btn btn-quiet btn-danger" @click="confirming = 'vaciar'">
        Vaciar papelera
      </button>
    </template>

    <p class="intro">
      Lo eliminado se guarda aquí {{ TRASH_RETENTION_DAYS }} días y después se borra
      definitivamente.
    </p>

    <InlineConfirm
      v-if="confirming === 'vaciar'"
      confirm-label="Vaciar papelera"
      @confirm="run(() => trashRepository.empty(), 'Papelera vaciada', 'No se pudo vaciar la papelera')"
      @cancel="confirming = null"
    >
      Se borrará todo lo que hay en la papelera. No se puede deshacer.
    </InlineConfirm>

    <template v-if="!loading">
      <section v-if="trash.projects.length" aria-labelledby="trash-projects">
        <h2 id="trash-projects" class="group-title">Proyectos</h2>
        <ul class="items">
          <li v-for="{ project, tasks } in trash.projects" :key="project.id" class="item">
            <div class="summary" v-bind="projectColorAttrs(project.color)">
              <ProjectIcon :icon="project.icon" tile size="sm" />
              <div class="text">
                <span class="name">{{ project.name }}</span>
                <span class="meta">
                  <template v-if="tasks.length">{{ tasksLabel(tasks.length) }} · </template>{{ expiry(project.deletedAt) }}
                </span>
              </div>
            </div>
            <InlineConfirm
              v-if="confirming === project.id"
              confirm-label="Eliminar definitivamente"
              @confirm="run(() => trashRepository.deleteProject(project.id), 'Proyecto eliminado definitivamente', 'No se pudo eliminar el proyecto')"
              @cancel="confirming = null"
            >
              Se borrará «{{ project.name }}»<template v-if="tasks.length"> {{ tasksLabel(tasks.length) }}</template>. No se puede deshacer.
            </InlineConfirm>
            <div v-else class="button-row">
              <button
                type="button"
                class="btn"
                @click="run(() => trashRepository.restoreProject(project.id), `Proyecto «${project.name}» restaurado`, 'No se pudo restaurar el proyecto')"
              >
                Restaurar<span class="visually-hidden"> {{ project.name }}</span>
              </button>
              <button type="button" class="btn btn-quiet btn-danger" @click="confirming = project.id">
                Eliminar<span class="visually-hidden"> {{ project.name }} definitivamente</span>
              </button>
            </div>
          </li>
        </ul>
      </section>

      <section v-if="trash.tasks.length" aria-labelledby="trash-tasks">
        <h2 id="trash-tasks" class="group-title">Tareas</h2>
        <ul class="items">
          <li v-for="task in trash.tasks" :key="task.id" class="item">
            <div class="text">
              <span class="name">{{ task.title }}</span>
              <span class="meta">{{ expiry(task.deletedAt) }}</span>
            </div>
            <InlineConfirm
              v-if="confirming === task.id"
              confirm-label="Eliminar definitivamente"
              @confirm="run(() => trashRepository.deleteTask(task.id), 'Tarea eliminada definitivamente', 'No se pudo eliminar la tarea')"
              @cancel="confirming = null"
            >
              Se borrará «{{ task.title }}». No se puede deshacer.
            </InlineConfirm>
            <div v-else class="button-row">
              <button
                type="button"
                class="btn"
                @click="run(() => trashRepository.restoreTask(task.id), 'Tarea restaurada', 'No se pudo restaurar la tarea')"
              >
                Restaurar<span class="visually-hidden"> {{ task.title }}</span>
              </button>
              <button type="button" class="btn btn-quiet btn-danger" @click="confirming = task.id">
                Eliminar<span class="visually-hidden"> {{ task.title }} definitivamente</span>
              </button>
            </div>
          </li>
        </ul>
      </section>

      <div v-if="isEmpty" class="empty-state">
        <p class="empty-title">La papelera está vacía</p>
        <p>Las tareas y los proyectos que elimines aparecerán aquí.</p>
      </div>
    </template>
  </PageView>
</template>

<style scoped>
.back {
  justify-self: start;
  font-size: var(--font-size-sm);
}

.intro {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.group-title {
  padding-block-end: var(--space-4);
  background: var(--divider);
  background-position: 50% 100%;
  font-size: var(--font-size-md);
}

.items {
  display: grid;
  margin: 0;
  padding: 0;
  list-style: none;
}

.item {
  display: grid;
  gap: var(--space-2);
  padding-block: var(--space-4);

  & + & {
    background: var(--divider);
  }

  & .button-row {
    justify-content: flex-start;
  }
}

.summary {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-inline-size: 0;
}

.text {
  display: grid;
  min-inline-size: 0;
}

.name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: var(--font-weight-medium);
}

.meta {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

/* Escritorio: acciones a la derecha del nombre */
@media (width >= 48rem) {
  .item {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;

    & .inline-confirm {
      grid-column: 1 / -1;
    }
  }
}
</style>
