import { beforeEach, describe, expect, it } from 'vitest'
import { db, projectRepository, taskRepository } from '@/data'
import { buildSampleData } from './sampleData'
import { countSampleData, loadSampleData, removeSampleData } from './sampleDb'

beforeEach(async () => {
  await Promise.all(db.tables.map((table) => table.clear()))
})

describe('carga de datos de prueba', () => {
  it('cargar dos veces no duplica y quitar deja los datos reales', async () => {
    const real = await taskRepository.add({ title: 'Mi tarea' })
    const realProject = await projectRepository.add({ name: 'Mi proyecto' })

    await loadSampleData()
    await loadSampleData()
    const expected = buildSampleData()
    expect(await countSampleData()).toBe(expected.tasks.length)
    expect(await db.projects.count()).toBe(expected.projects.length + 1)

    // Una tarea real en un proyecto de prueba sobrevive, sin proyecto
    const sampleProject = (await db.projects.toArray()).find((p) => p.id !== realProject.id)!
    const inSample = await taskRepository.add({ title: 'Real en proyecto de prueba', projectId: sampleProject.id })

    await removeSampleData()
    expect(await countSampleData()).toBe(0)
    expect((await db.tasks.toArray()).map((t) => t.id).sort()).toEqual([real.id, inSample.id].sort())
    expect(await taskRepository.get(inSample.id)).toMatchObject({ projectId: null })
    expect((await db.projects.toArray()).map((p) => p.id)).toEqual([realProject.id])
    expect(await db.completionEvents.count()).toBe(0)
  })
})
