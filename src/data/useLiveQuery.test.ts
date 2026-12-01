import { beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, ref } from 'vue'
import { db } from './db'
import { taskRepository } from './tasks'
import { useLiveQuery } from './useLiveQuery'

beforeEach(async () => {
  await Promise.all(db.tables.map((table) => table.clear()))
})

describe('useLiveQuery', () => {
  it('actualiza el resultado cuando cambian los datos', async () => {
    const scope = effectScope()
    const { data, loading } = scope.run(() => useLiveQuery(() => taskRepository.all(), []))!

    await vi.waitFor(() => expect(loading.value).toBe(false))
    expect(data.value).toHaveLength(0)

    await taskRepository.add({ title: 'nueva' })
    await vi.waitFor(() => expect(data.value).toHaveLength(1))

    scope.stop()
  })

  it('se vuelve a suscribir cuando cambia la fuente reactiva', async () => {
    await taskRepository.add({ title: 'a', projectId: 'p1' })
    await taskRepository.add({ title: 'b', projectId: 'p2' })
    const projectId = ref('p1')

    const scope = effectScope()
    const { data } = scope.run(() =>
      useLiveQuery(() => taskRepository.byProject(projectId.value), [], projectId),
    )!

    await vi.waitFor(() => expect(data.value.map((t) => t.title)).toEqual(['a']))
    projectId.value = 'p2'
    await vi.waitFor(() => expect(data.value.map((t) => t.title)).toEqual(['b']))

    scope.stop()
  })
})
