import { describe, expect, it } from 'vitest'
import { BACKUP_FORMAT, BackupError, backupFileName, createBackup, isNewer, parseBackup } from './backup'
import { createProject } from './project'
import { createTask } from './task'

const now = new Date('2026-12-22T10:00:00Z')

function sample() {
  const project = createProject({ name: 'Casa', color: '#0285ff', icon: null }, now)
  const task = createTask({ title: 'Pintar', projectId: project.id, dueDate: '2026-12-24' }, now)
  return createBackup({ tasks: [task], projects: [project], completionEvents: [{ id: 'e1', taskId: task.id, completedAt: now.toISOString() }] }, now)
}

describe('copia de seguridad', () => {
  it('lee una copia exportada', () => {
    const backup = sample()
    expect(parseBackup(JSON.stringify(backup))).toEqual(backup)
  })

  it('completa el icono de los proyectos antiguos', () => {
    const backup = sample()
    const { icon: _icon, ...old } = backup.projects[0]!
    const parsed = parseBackup(JSON.stringify({ ...backup, projects: [old] }))
    expect(parsed.projects[0]!.icon).toBeNull()
  })

  it('lee copias con marca BOM o espacios alrededor', () => {
    const backup = sample()
    expect(parseBackup('\uFEFF' + JSON.stringify(backup) + '\n')).toEqual(backup)
  })

  it('avisa si el archivo está vacío', () => {
    expect(() => parseBackup('  ')).toThrow('vacío')
  })

  it('rechaza archivos que no son copias de Vinnie', () => {
    expect(() => parseBackup('no es json')).toThrow(BackupError)
    expect(() => parseBackup('{"app":"otra","format":1}')).toThrow('no es una copia de Vinnie')
    expect(() => parseBackup('[]')).toThrow(BackupError)
  })

  it('rechaza copias de un formato más nuevo', () => {
    const text = JSON.stringify({ ...sample(), format: BACKUP_FORMAT + 1 })
    expect(() => parseBackup(text)).toThrow('versión más nueva')
  })

  it('rechaza copias con datos no válidos', () => {
    const backup = sample()
    const broken = { ...backup, tasks: [{ ...backup.tasks[0]!, priority: 'urgente' }] }
    expect(() => parseBackup(JSON.stringify(broken))).toThrow('dañada')
    const badDate = { ...backup, tasks: [{ ...backup.tasks[0]!, dueDate: '2026-02-30' }] }
    expect(() => parseBackup(JSON.stringify(badDate))).toThrow('dañada')
  })

  it('el más reciente gana por versión y, a igualdad, por fecha', () => {
    const base = { id: 'a', createdAt: '', deletedAt: null }
    expect(isNewer({ ...base, version: 3, updatedAt: '2026-01-01' }, { ...base, version: 2, updatedAt: '2026-12-01' })).toBe(true)
    expect(isNewer({ ...base, version: 2, updatedAt: '2026-12-02' }, { ...base, version: 2, updatedAt: '2026-12-01' })).toBe(true)
    expect(isNewer({ ...base, version: 2, updatedAt: '2026-12-01' }, { ...base, version: 2, updatedAt: '2026-12-01' })).toBe(false)
  })

  it('nombra el archivo con la fecha local', () => {
    expect(backupFileName(new Date(2026, 0, 5))).toBe('vinnie-copia-2026-01-05.json')
  })
})
