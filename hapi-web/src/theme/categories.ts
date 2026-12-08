export const CATEGORY_KEYS = ['health', 'lifestyle', 'connection', 'intelligence', 'purpose'] as const

export type Category = (typeof CATEGORY_KEYS)[number]

export interface CategoryMeta {
  /** Rings and dots only. */
  color: string
  /** Text colour on `tint` backgrounds. */
  ink: string
  tint: string
  label: string
  wellbeingTypes: readonly string[]
}

export const CATEGORIES: Record<Category, CategoryMeta> = {
  health: {
    color: '#4CD137',
    ink: '#23711A',
    tint: '#EAF8E6',
    label: 'health',
    wellbeingTypes: ['physical', 'emotional', 'cognitive'],
  },
  lifestyle: {
    color: '#FF8C1A',
    ink: '#A85300',
    tint: '#FFF1E3',
    label: 'lifestyle',
    wellbeingTypes: ['environmental', 'digital', 'economic', 'material', 'hedonic'],
  },
  connection: {
    color: '#6B3FA0',
    ink: '#6B3FA0',
    tint: '#F1EBF8',
    label: 'connection',
    wellbeingTypes: ['relational', 'social'],
  },
  intelligence: {
    color: '#4A7DFF',
    ink: '#2F5BD9',
    tint: '#EAF0FF',
    label: 'intelligence',
    wellbeingTypes: ['intellectual', 'identity'],
  },
  purpose: {
    color: '#3EC1F3',
    ink: '#0B6F94',
    tint: '#E6F7FD',
    label: 'purpose',
    wellbeingTypes: ['eudaimonic'],
  },
}

/** Dot/tag styling for locked or uncategorised tasks. */
export const NEUTRAL = { color: '#B4B6C0', ink: '#4A4B58', tint: '#ECEDF0' } as const

export function categoryStyle(category: Category | null | undefined) {
  return category ? CATEGORIES[category] : NEUTRAL
}
