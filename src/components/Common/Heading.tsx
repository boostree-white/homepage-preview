export type HeadingProps = {
  text: string
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl'
}

export function Heading({ text, size = 'xl' }: HeadingProps) {
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl',
    '2xl': 'text-2xl',
  }

  return (
    <h2 className={`font-bold text-gray-900 ${sizeClasses[size]}`}>{text}</h2>
  )
}
