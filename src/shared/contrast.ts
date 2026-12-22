/** Contraste de color según WCAG 2.x. */
export type Rgb = readonly [number, number, number]

const channel = (value: number) => {
  const c = value / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

/** Luminancia relativa de un color sRGB con canales de 0 a 255. */
export function relativeLuminance([r, g, b]: Rgb): number {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

/** Relación de contraste entre dos colores, de 1 a 21; el orden no importa. */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const [light, dark] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x)
  return (light! + 0.05) / (dark! + 0.05)
}

let context: CanvasRenderingContext2D | null | undefined

/**
 * Convierte cualquier color CSS calculado (hex, rgb, oklch, colores relativos…)
 * a sRGB pintándolo en un canvas de 1×1. Devuelve null si no se puede resolver.
 */
export function resolveColor(css: string): Rgb | null {
  context ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext(
    '2d',
    { willReadFrequently: true },
  )
  if (!context) return null
  context.clearRect(0, 0, 1, 1)
  context.fillStyle = '#000'
  context.fillStyle = css
  context.fillRect(0, 0, 1, 1)
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data
  return [r!, g!, b!]
}
