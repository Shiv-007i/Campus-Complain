import { CATEGORIES } from '@/domain/constants.js'

/** Seed categories straight from domain/constants.js (single source of truth). */
export function buildCategories() {
  return CATEGORIES.map((category) => ({ ...category }))
}
