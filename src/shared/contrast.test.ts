import { describe, expect, it } from 'vitest'
import { contrastRatio, relativeLuminance, type Rgb } from './contrast'

const hex = (value: string): Rgb => {
  const n = parseInt(value.slice(1), 16)
  return [n >> 16, (n >> 8) & 255, n & 255]
}

describe('contraste', () => {
  it('luminancia de blanco y negro', () => {
    expect(relativeLuminance([255, 255, 255])).toBeCloseTo(1)
    expect(relativeLuminance([0, 0, 0])).toBe(0)
  })

  it('blanco sobre negro es 21:1 y no depende del orden', () => {
    expect(contrastRatio([255, 255, 255], [0, 0, 0])).toBeCloseTo(21)
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21)
  })

  it.each([
    ['#E1E100', '#266210', 5.28],
    ['#E1E100', '#063B00', 9.17],
    ['#90B800', '#266210', 3.19],
  ])('%s sobre %s', (fg, bg, expected) => {
    expect(contrastRatio(hex(fg), hex(bg))).toBeCloseTo(expected, 2)
  })
})
