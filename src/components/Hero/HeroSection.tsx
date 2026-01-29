import type { ReactNode } from 'react'

export type HeroSectionProps = {
  layout?: 'center' | 'left' | 'right'
  children?: ReactNode
}

export function HeroSection({ layout = 'center', children }: HeroSectionProps) {
  const layoutClasses = {
    center: 'items-center text-center',
    left: 'items-start text-left',
    right: 'items-end text-right',
  }

  return (
    <div
      className={`flex flex-col gap-4 py-16 px-8 bg-gradient-to-br from-blue-50 to-indigo-100 ${layoutClasses[layout]}`}
    >
      {children}
    </div>
  )
}
