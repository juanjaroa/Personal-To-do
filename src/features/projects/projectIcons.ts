/**
 * Dibujo y nombre de cada icono de proyecto (set Lucide, licencia ISC).
 * Las claves viven en el dominio (PROJECT_ICONS); aquí solo se importan los
 * iconos usados, para que el build no incluya el resto del set.
 */
import type { Component } from 'vue'
import {
  Asterisk,
  Book,
  Braces,
  Brain,
  Briefcase,
  ChartColumn,
  CircleDollarSign,
  Dumbbell,
  Earth,
  FlaskConical,
  Flower2,
  Folder,
  Globe,
  GraduationCap,
  Heart,
  Music,
  NotebookText,
  Palette,
  PawPrint,
  Pencil,
  PencilRuler,
  PenTool,
  Plane,
  Popcorn,
  Scale,
  Sprout,
  SquareTerminal,
  Stethoscope,
  Weight,
  Wrench,
} from '@lucide/vue'
import { DEFAULT_PROJECT_ICON, PROJECT_ICONS, type ProjectIcon } from '@/domain'

export const PROJECT_ICON_COMPONENTS: Record<ProjectIcon, { component: Component; name: string }> = {
  carpeta: { component: Folder, name: 'Carpeta' },
  dinero: { component: CircleDollarSign, name: 'Dinero' },
  libro: { component: Book, name: 'Libro' },
  estudios: { component: GraduationCap, name: 'Estudios' },
  lapiz: { component: Pencil, name: 'Lápiz' },
  diseno: { component: PenTool, name: 'Diseño' },
  codigo: { component: Braces, name: 'Código' },
  terminal: { component: SquareTerminal, name: 'Terminal' },
  musica: { component: Music, name: 'Música' },
  ocio: { component: Popcorn, name: 'Ocio' },
  manualidades: { component: PencilRuler, name: 'Manualidades' },
  arte: { component: Palette, name: 'Arte' },
  salud: { component: Stethoscope, name: 'Salud' },
  medicina: { component: Asterisk, name: 'Medicina' },
  bienestar: { component: Flower2, name: 'Bienestar' },
  trabajo: { component: Briefcase, name: 'Trabajo' },
  estadisticas: { component: ChartColumn, name: 'Estadísticas' },
  ejercicio: { component: Weight, name: 'Ejercicio' },
  gimnasio: { component: Dumbbell, name: 'Gimnasio' },
  notas: { component: NotebookText, name: 'Notas' },
  legal: { component: Scale, name: 'Legal' },
  mundo: { component: Earth, name: 'Mundo' },
  viajes: { component: Plane, name: 'Viajes' },
  idiomas: { component: Globe, name: 'Idiomas' },
  herramientas: { component: Wrench, name: 'Herramientas' },
  mascotas: { component: PawPrint, name: 'Mascotas' },
  ciencia: { component: FlaskConical, name: 'Ciencia' },
  mente: { component: Brain, name: 'Mente' },
  amor: { component: Heart, name: 'Amor' },
  plantas: { component: Sprout, name: 'Plantas' },
}

/** Iconos en el orden de la rejilla del formulario. */
export const PROJECT_ICON_OPTIONS = PROJECT_ICONS.map((key) => ({ key, ...PROJECT_ICON_COMPONENTS[key] }))

export function projectIconFor(icon: ProjectIcon | null | undefined) {
  return PROJECT_ICON_COMPONENTS[icon ?? DEFAULT_PROJECT_ICON]
}
