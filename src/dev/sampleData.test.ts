import { describe, expect, it } from 'vitest'
import { isActive, isOverdue, PROJECT_ICONS, TASK_PRIORITIES, toDateKey } from '@/domain'
import { PROJECT_COLORS } from '@/features/projects/projectColors'
import { buildSampleData, isSampleId } from './sampleData'

describe('datos de prueba', () => {
  const now = new Date(2026, 11, 22, 12)
  const today = toDateKey(now)
  const { projects, tasks, completionEvents } = buildSampleData(now)

  it('todos los identificadores son de prueba y únicos', () => {
    const ids = [...projects, ...tasks, ...completionEvents].map((e) => e.id)
    expect(ids.every(isSampleId)).toBe(true)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('hay un proyecto por color de la paleta, uno sin color y uno con color propio', () => {
    for (const c of PROJECT_COLORS) expect(projects.some((p) => p.color === c.value)).toBe(true)
    expect(projects.some((p) => p.color === null)).toBe(true)
    expect(projects.some((p) => p.color === '#8b5a2b')).toBe(true)
  })

  it('usa iconos válidos y distintos, y deja un proyecto sin icono', () => {
    const icons = projects.map((p) => p.icon).filter((i) => i !== null)
    expect(icons.every((i) => PROJECT_ICONS.includes(i))).toBe(true)
    expect(new Set(icons).size).toBe(icons.length)
    expect(projects.some((p) => p.icon === null)).toBe(true)
  })

  it('cubre cada estado y cada prioridad vencida, para hoy y activa', () => {
    for (const status of ['pending', 'in_progress', 'completed', 'archived']) {
      expect(tasks.some((t) => t.status === status)).toBe(true)
    }
    for (const priority of TASK_PRIORITIES) {
      expect(tasks.some((t) => t.priority === priority && isOverdue(t, today))).toBe(true)
      expect(tasks.some((t) => t.priority === priority && t.dueDate === today && isActive(t))).toBe(true)
    }
    expect(tasks.some((t) => isActive(t) && t.dueDate === null && t.projectId === null)).toBe(true)
  })

  it('cada tarea hecha tiene su evento de finalización y sus proyectos existen', () => {
    const done = tasks.filter((t) => t.status === 'completed')
    expect(done.length).toBeGreaterThan(0)
    for (const t of done) expect(completionEvents.some((e) => e.taskId === t.id)).toBe(true)
    const projectIds = new Set(projects.map((p) => p.id))
    expect(tasks.every((t) => t.projectId === null || projectIds.has(t.projectId))).toBe(true)
  })
})
