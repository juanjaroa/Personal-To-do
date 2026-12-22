/** Carga y quita los datos de prueba en la base de datos local (solo desarrollo). */
import { db } from '@/data'
import { buildSampleData, isSampleId, SAMPLE_ID_PREFIX } from './sampleData'

/** Quita los datos de prueba y deja intactos los demás. */
export async function removeSampleData(): Promise<void> {
  await db.transaction('rw', db.tasks, db.projects, db.completionEvents, async () => {
    await db.tasks.where(':id').startsWith(SAMPLE_ID_PREFIX).delete()
    await db.projects.where(':id').startsWith(SAMPLE_ID_PREFIX).delete()
    // Eventos de las tareas de prueba, también los creados al completarlas a mano
    await db.completionEvents.filter((e) => isSampleId(e.id) || isSampleId(e.taskId)).delete()
    // Una tarea real añadida a un proyecto de prueba se queda, sin proyecto
    await db.tasks
      .filter((t) => t.projectId !== null && isSampleId(t.projectId))
      .modify({ projectId: null })
  })
}

/** Carga los datos de prueba; si ya estaban, los sustituye por unos nuevos. */
export async function loadSampleData(): Promise<void> {
  const data = buildSampleData()
  await removeSampleData()
  await db.transaction('rw', db.tasks, db.projects, db.completionEvents, async () => {
    await db.projects.bulkAdd(data.projects)
    await db.tasks.bulkAdd(data.tasks)
    await db.completionEvents.bulkAdd(data.completionEvents)
  })
}

export async function countSampleData(): Promise<number> {
  return db.tasks.where(':id').startsWith(SAMPLE_ID_PREFIX).count()
}
