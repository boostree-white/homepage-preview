import type { ReactNode } from 'react'

type ProductCardSectionProps = {
  children?: ReactNode
}

export function ProductCardSection({ children }: ProductCardSectionProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {children}
    </div>
  )
}
