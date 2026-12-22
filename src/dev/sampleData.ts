/**
 * Datos de prueba para revisar colores, iconos y estados en la interfaz.
 * Solo se usan en desarrollo (`import.meta.env.DEV`); no llegan al build de
 * producción. Cubren cada estado, prioridad, tipo de fecha y color de proyecto.
 *
 * Todos los identificadores empiezan por SAMPLE_ID_PREFIX (UUID v4 válidos), así
 * que se pueden quitar sin tocar los datos reales.
 */
import {
  addDays,
  type CompletionEvent,
  createProject,
  createTask,
  type DateKey,
  type NewTaskInput,
  type Project,
  PROJECT_ICONS,
  type ProjectIcon,
  type Task,
  type TaskPriority,
  TASK_PRIORITIES,
  toDateKey,
} from '@/domain'
import { PROJECT_COLORS } from '@/features/projects/projectColors'

export const SAMPLE_ID_PREFIX = '00000000-0000-4000-8000-'

export interface SampleData {
  projects: Project[]
  tasks: Task[]
  completionEvents: CompletionEvent[]
}

export function isSampleId(id: string): boolean {
  return id.startsWith(SAMPLE_ID_PREFIX)
}

const PRIORITY_NAMES: Record<TaskPriority, string> = {
  critical: 'crítica',
  high: 'alta',
  medium: 'media',
  low: 'baja',
  none: 'sin prioridad',
}

export function buildSampleData(now: Date = new Date()): SampleData {
  let counter = 0
  const nextId = () => SAMPLE_ID_PREFIX + (++counter).toString(16).padStart(12, '0')
  const today: DateKey = toDateKey(now)
  const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 3_600_000)

  // ---------- Proyectos ----------
  // Cada proyecto con un icono distinto, recorriendo la lista desde el segundo
  let iconIndex = 0
  const project = (
    name: string,
    color: string | null,
    description = '',
    icon: ProjectIcon | null = PROJECT_ICONS[++iconIndex % PROJECT_ICONS.length]!,
  ) => ({
    ...createProject({ name, color, description, icon }, hoursAgo(24 * 30)),
    id: nextId(),
  })
  // Uno por cada color de la paleta
  const byColor = PROJECT_COLORS.map((c) => project(`Proyecto ${c.name.toLowerCase()}`, c.value))
  const noColor = project('Sin color ni icono', null, 'Color e icono por defecto', null)
  const customColor = project('Color propio', '#8b5a2b', 'Color fuera de la paleta (#8b5a2b)')
  const longName = project(
    'Proyecto con un nombre bastante largo para ver cómo se recorta en la interfaz',
    PROJECT_COLORS[5].value,
    'Descripción larga: sirve para revisar cómo se ajusta el texto en las tarjetas de proyecto cuando ocupa varias líneas.',
  )
  const empty = project('Proyecto vacío', PROJECT_COLORS[6].value, 'Sin tareas')
  const projects = [...byColor, noColor, customColor, longName, empty]
  const withTasks = [...byColor, noColor, customColor]

  // ---------- Tareas ----------
  const tasks: Task[] = []
  const completionEvents: CompletionEvent[] = []
  const task = (input: NewTaskInput, createdHoursAgo = 48) => {
    const created = { ...createTask(input, hoursAgo(createdHoursAgo)), id: nextId() }
    tasks.push(created)
    return created
  }
  const projectAt = (i: number) => withTasks[i % withTasks.length]!.id

  // Vencidas: una por prioridad, con y sin proyecto, y una muy antigua
  TASK_PRIORITIES.forEach((priority, i) => {
    task({
      title: `Vencida ${PRIORITY_NAMES[priority]}`,
      priority,
      dueDate: addDays(today, -(i + 1)),
      projectId: i % 2 === 0 ? projectAt(i) : null,
    })
  })
  task({ title: 'Vencida hace un mes, en curso', status: 'in_progress', priority: 'high', dueDate: addDays(today, -30), projectId: projectAt(2) })

  // Hoy: todas las prioridades, en curso y pendientes
  TASK_PRIORITIES.forEach((priority, i) => {
    task({
      title: `Hoy ${PRIORITY_NAMES[priority]}${i % 2 === 1 ? ', en curso' : ''}`,
      priority,
      status: i % 2 === 1 ? 'in_progress' : 'pending',
      dueDate: today,
      projectId: projectAt(i + 3),
    })
  })

  // Próximas: mañana, esta semana, el mes que viene y lejos
  const upcoming: [string, number][] = [
    ['Mañana', 1],
    ['Pasado mañana', 2],
    ['Dentro de cinco días', 5],
    ['La semana que viene', 8],
    ['Dentro de un mes', 31],
    ['Dentro de un año', 365],
  ]
  upcoming.forEach(([title, days], i) => {
    task({
      title,
      priority: TASK_PRIORITIES[i % TASK_PRIORITIES.length],
      dueDate: addDays(today, days),
      projectId: i === 3 ? null : projectAt(i + 5),
    })
  })

  // Sin fecha: con notas, título largo, sin proyecto y una por proyecto
  task({ title: 'Sin fecha con notas', notes: 'Notas de ejemplo.\nSegunda línea.', projectId: projectAt(0) })
  task({
    title: 'Tarea con un título muy largo que debería ocupar varias líneas en pantallas estrechas para revisar el ajuste del texto',
    priority: 'medium',
    projectId: longName.id,
  })
  task({ title: 'Captura rápida, sin nada más' })
  task({ title: 'Sin fecha en curso, sin proyecto', status: 'in_progress' })
  withTasks.forEach((p, i) => {
    task({ title: `Tarea de ${p.name.toLowerCase()}`, projectId: p.id, priority: TASK_PRIORITIES[(i + 2) % TASK_PRIORITIES.length] })
  })

  // Hechas: hoy, ayer, esta semana y antes; con y sin proyecto
  const completedAgo = [1, 3, 20, 30, 50, 24 * 4, 24 * 10, 24 * 40]
  completedAgo.forEach((hours, i) => {
    const done = task(
      {
        title: `Hecha ${PRIORITY_NAMES[TASK_PRIORITIES[i % TASK_PRIORITIES.length]!]}`,
        status: 'completed',
        priority: TASK_PRIORITIES[i % TASK_PRIORITIES.length],
        dueDate: i % 3 === 0 ? addDays(today, -Math.round(hours / 24)) : null,
        projectId: i % 4 === 3 ? null : projectAt(i),
      },
      hours + 24,
    )
    const at = hoursAgo(hours).toISOString()
    done.updatedAt = at
    completionEvents.push({ id: nextId(), taskId: done.id, completedAt: at })
  })

  // Archivadas
  ;['Archivada con proyecto', 'Archivada sin proyecto', 'Archivada crítica vencida'].forEach((title, i) => {
    const archived = task(
      {
        title,
        status: 'archived',
        priority: i === 2 ? 'critical' : 'none',
        dueDate: i === 2 ? addDays(today, -7) : null,
        projectId: i === 1 ? null : projectAt(i + 1),
      },
      24 * (i + 5),
    )
    archived.updatedAt = hoursAgo(24 * (i + 1)).toISOString()
  })

  return { projects, tasks, completionEvents }
}
