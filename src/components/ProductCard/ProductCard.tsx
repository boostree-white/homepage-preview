import type { ProductCardProps } from './types'

export function ProductCard({
  name,
  price,
  imageUrl,
  description,
}: ProductCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <img src={imageUrl} alt={name} className="w-full h-48 object-cover" />
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 truncate">{name}</h3>
        {description && (
          <p className="mt-1 text-sm text-gray-500 line-clamp-2">
            {description}
          </p>
        )}
        <p className="mt-2 text-xl font-bold text-blue-600">
          {price.toLocaleString()}원
        </p>
      </div>
    </div>
  )
}
