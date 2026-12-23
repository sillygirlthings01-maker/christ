export type ItemKind = 'ornament' | 'garland' | 'topper' | 'gift' | 'mystery'

export type DecorItem = {
  id: string
  name: string
  kind: ItemKind
  category: CategoryId
}

export type CategoryId = 'ornaments' | 'lights' | 'toppers' | 'mystery'

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'ornaments', label: 'Ornaments' },
  { id: 'lights', label: 'Lights & Garland' },
  { id: 'toppers', label: 'Tree Toppers' },
  { id: 'mystery', label: 'Mystery Gift Box' },
]

export const ITEMS: DecorItem[] = [
  { id: 'bauble-red', name: 'Cherry Bauble', kind: 'ornament', category: 'ornaments' },
  { id: 'bauble-gold', name: 'Gold Bauble', kind: 'ornament', category: 'ornaments' },
  { id: 'bauble-pink', name: 'Blush Bauble', kind: 'ornament', category: 'ornaments' },
  { id: 'candy-cane', name: 'Candy Cane', kind: 'ornament', category: 'ornaments' },
  { id: 'gingerbread', name: 'Gingerbread', kind: 'ornament', category: 'ornaments' },
  { id: 'snowflake', name: 'Snowflake', kind: 'ornament', category: 'ornaments' },
  { id: 'fairy-lights', name: 'Fairy Lights', kind: 'garland', category: 'lights' },
  { id: 'gold-tinsel', name: 'Gold Tinsel', kind: 'garland', category: 'lights' },
  { id: 'berry-garland', name: 'Berry Garland', kind: 'garland', category: 'lights' },
  { id: 'star', name: 'Golden Star', kind: 'topper', category: 'toppers' },
  { id: 'bow', name: 'Velvet Bow', kind: 'topper', category: 'toppers' },
  { id: 'snow-topper', name: 'Snow Crystal', kind: 'topper', category: 'toppers' },
  { id: 'mystery', name: 'Mystery Box', kind: 'mystery', category: 'mystery' },
  { id: 'gift-pink', name: 'Pink Present', kind: 'gift', category: 'mystery' },
  { id: 'gift-green', name: 'Green Present', kind: 'gift', category: 'mystery' },
]

/** Every decoration costs the same at the boutique, in US dollars. */
export const PRICE = 2

export const getItem = (id: string) => ITEMS.find((item) => item.id === id)

export const randomSurprise = () => {
  const pool = ITEMS.filter((item) => item.kind !== 'mystery')
  return pool[Math.floor(Math.random() * pool.length)]
}

export const INGREDIENTS = [
  { id: 'flour', name: 'Flour & Spices', color: 'oklch(0.93 0.03 85)' },
  { id: 'fruit', name: 'Dried Fruits & Nuts', color: 'oklch(0.45 0.1 30)' },
  { id: 'butter', name: 'Butter & Sugar', color: 'oklch(0.9 0.09 95)' },
  { id: 'glaze', name: 'Holiday Glaze', color: 'oklch(0.7 0.13 45)' },
] as const
