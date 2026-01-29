export type ButtonProps = {
  text: string
  color?: 'blue' | 'green' | 'red' | 'gray'
  onClick?: () => void
}

export function Button({ text, color = 'blue', onClick }: ButtonProps) {
  const colorClasses = {
    blue: 'bg-blue-500 hover:bg-blue-600',
    green: 'bg-green-500 hover:bg-green-600',
    red: 'bg-red-500 hover:bg-red-600',
    gray: 'bg-gray-500 hover:bg-gray-600',
  }

  return (
    <button
      onClick={onClick}
      className={`px-6 py-3 text-white font-medium rounded-lg transition-colors ${colorClasses[color]}`}
    >
      {text}
    </button>
  )
}
