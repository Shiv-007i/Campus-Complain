/**
 * WCAG 2 contrast ratio, used by the /_design token sheet to measure the real
 * token values at runtime (README §14.2: every text/background pair must be AA).
 */

/** WCAG AA minimums: 4.5:1 for body text, 3:1 for large text and UI marks. */
export const AA = Object.freeze({ TEXT: 4.5, UI: 3 })

/** A 3- or 6-digit hex colour string (as theme.css stores it) → [r, g, b] in 0–255. */
export function hexToRgb(hex) {
  let digits = hex.trim().replace('#', '')
  if (digits.length === 3) digits = [...digits].map((d) => d + d).join('')
  return [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16))
}

/** Relative luminance from the WCAG 2 definition. */
export function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const value = channel / 255
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Contrast ratio between two colours, from 1 to 21. */
export function contrastRatio(foreground, background) {
  const a = relativeLuminance(foreground)
  const b = relativeLuminance(background)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}
