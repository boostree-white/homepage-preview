export type MapProps = {
  address?: string
}

export function Map({ address = '서울시 강남구' }: MapProps) {
  return (
    <div className="bg-gray-100 rounded-lg overflow-hidden">
      <div className="h-64 bg-gray-200 flex items-center justify-center">
        <div className="text-center text-gray-500">
          <div className="text-4xl mb-2">📍</div>
          <p className="font-medium">{address}</p>
          <p className="text-sm">(지도 플레이스홀더)</p>
        </div>
      </div>
    </div>
  )
}
