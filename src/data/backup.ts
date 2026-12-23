import { type Backup, type BaseEntity, createBackup, isNewer } from '@/domain'
import type { EntityTable } from 'dexie'
import { db } from './db'
import { watchStorage } from './storageStatus'

/** Ids de los datos de prueba (src/dev/sampleData.ts): no van en las copias. */
const SAMPLE_ID_PREFIX = '00000000-0000-4000-8000-'
const isReal = (record: { id: string }) =>
  !(import.meta.env.DEV && record.id.startsWith(SAMPLE_ID_PREFIX))

export interface MergeCount {
  added: number
  updated: number
}

export interface ImportResult {
  tasks: MergeCount
  projects: MergeCount
}

/** Guarda los registros nuevos o más recientes que los del dispositivo; nunca borra. */
async function merge<T extends BaseEntity>(
  table: EntityTable<T, 'id'>,
  incoming: T[],
): Promise<MergeCount> {
  // Las claves de las tablas son los ids (string); Dexie no lo deduce en genérico.
  const current = await table.bulkGet(incoming.map((r) => r.id) as never[])
  const added: T[] = []
  const updated: T[] = []
  incoming.forEach((record, i) => {
    const existing = current[i]
    if (!existing) added.push(record)
    else if (isNewer(record, existing)) updated.push(record)
  })
  await table.bulkPut([...added, ...updated])
  return { added: added.length, updated: updated.length }
}

export const backupRepository = {
  async export(): Promise<Backup> {
    const [tasks, projects, completionEvents] = await watchStorage(
      db.transaction('r', db.tasks, db.projects, db.completionEvents, () =>
        Promise.all([db.tasks.toArray(), db.projects.toArray(), db.completionEvents.toArray()]),
      ),
    )
    return createBackup({
      tasks: tasks.filter(isReal),
      projects: projects.filter(isReal),
      completionEvents: completionEvents.filter(isReal),
    })
  },

  async import(backup: Backup): Promise<ImportResult> {
    return watchStorage(
      db.transaction('rw', db.tasks, db.projects, db.completionEvents, async () => {
        const projects = await merge(db.projects, backup.projects)
        const tasks = await merge(db.tasks, backup.tasks)
        const known = new Set(
          (await db.completionEvents.bulkGet(backup.completionEvents.map((e) => e.id))).map((e) => e?.id),
        )
        await db.completionEvents.bulkAdd(backup.completionEvents.filter((e) => !known.has(e.id)))
        return { tasks, projects }
      }),
    )
  },
}
