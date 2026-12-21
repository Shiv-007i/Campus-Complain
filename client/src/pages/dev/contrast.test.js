import { contrastRatio, hexToRgb } from '@/pages/dev/contrast.js'

describe('contrast (WCAG 2)', () => {
  it('reads 3- and 6-digit hex', () => {
    expect(hexToRgb('#fff')).toEqual([255, 255, 255])
    expect(hexToRgb(' #1c1b19 ')).toEqual([28, 27, 25])
  })

  it('gives 21:1 for black on white and 1:1 for a colour on itself', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrastRatio('#7a766d', '#7a766d')).toBeCloseTo(1, 5)
  })

  it('matches the README note: the old ink-3 fails on paper (≈ 4.2:1)', () => {
    expect(contrastRatio('#7a766d', '#f7f5f0')).toBeCloseTo(4.15, 2)
  })

  it('is symmetric', () => {
    expect(contrastRatio('#1e4d3b', '#ffffff')).toBeCloseTo(contrastRatio('#ffffff', '#1e4d3b'))
  })
})
