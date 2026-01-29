import type { ReactNode } from 'react'

export type TestimonialSectionProps = {
  children?: ReactNode
}

export function TestimonialSection({ children }: TestimonialSectionProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {children}
    </div>
  )
}
