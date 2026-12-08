import { CATEGORIES, type Category } from '../theme/categories'

export function CategoryDot({ color, size = 10 }: { color: string; size?: number }) {
  return <span aria-hidden="true" className="inline-block shrink-0 rounded-full" style={{ width: size, height: size, backgroundColor: color }} />
}

export function CategoryChip({ category }: { category: Category }) {
  const meta = CATEGORIES[category]
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-sm font-semibold text-muted lowercase">
      <CategoryDot color={meta.color} />
      {meta.label}
    </span>
  )
}
