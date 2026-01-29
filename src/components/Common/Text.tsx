export type TextProps = {
  text: string
  color?: 'gray' | 'black' | 'white'
}

export function Text({ text, color = 'gray' }: TextProps) {
  const colorClasses = {
    gray: 'text-gray-600',
    black: 'text-gray-900',
    white: 'text-white',
  }

  return <p className={colorClasses[color]}>{text}</p>
}
