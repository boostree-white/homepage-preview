// UI 컴포넌트 Props (Presentation)
export type ProductCardProps = {
  name: string
  price: number
  imageUrl: string
  description?: string
}

// 서버에서 오는 raw 데이터
export type ProductServerData = {
  id?: number
  product_name?: string
  price_krw?: number
  thumbnail_url?: string
  short_desc?: string
}
