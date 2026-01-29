import type { ReactNode } from 'react'

export type ContactSectionProps = {
  children?: ReactNode
}

export function ContactSection({ children }: ContactSectionProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {children}
    </div>
  )
}
