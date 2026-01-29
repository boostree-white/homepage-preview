import type { ProductCardProps } from './ProductCard'

// 섹션 타입 → Props 타입 매핑
type ProductCardSectionProps = {
  title: string
  backgroundColor?: string
  layout?: 'grid' | 'list'
}

type SectionPropsMap = {
  'product-card': ProductCardSectionProps
}

type SectionType = keyof SectionPropsMap

// 섹션 아이템 타입 → Props 타입 매핑
type SectionItemPropsMap = {
  'product-card': ProductCardProps[]
}

type SectionItemType = keyof SectionItemPropsMap

// 서버 데이터 → ProductCardProps 변환
function transformProductData(serverData: {
  product_name?: string
  price_krw?: number
  thumbnail_url?: string
  short_desc?: string
}): ProductCardProps {
  return {
    name: serverData.product_name ?? '',
    price: serverData.price_krw ?? 0,
    imageUrl: serverData.thumbnail_url ?? '',
    description: serverData.short_desc,
  }
}

function transformProductList(
  products:
    | Array<{
        product_name?: string
        price_krw?: number
        thumbnail_url?: string
        short_desc?: string
      }>
    | undefined,
): ProductCardProps[] {
  if (!products) return []
  return products.map(transformProductData)
}

// 섹션 transform 함수
export function transformSection<T extends SectionType>(
  data: Record<string, unknown>,
  type: T,
): SectionPropsMap[T] | null {
  switch (type) {
    case 'product-card': {
      const section = data.section as
        | {
            title?: string
            background_color?: string
            layout?: string
          }
        | undefined
      if (!section) return null
      return {
        title: section.title ?? '',
        backgroundColor: section.background_color,
        layout: section.layout as 'grid' | 'list' | undefined,
      } as SectionPropsMap[T]
    }
    default:
      return null
  }
}

// 섹션 아이템 transform 함수
export function transformSectionItem<T extends SectionItemType>(
  data: Record<string, unknown>,
  type: T,
): SectionItemPropsMap[T] | null {
  switch (type) {
    case 'product-card':
      return transformProductList(
        data.products as Parameters<typeof transformProductList>[0],
      ) as SectionItemPropsMap[T]
    default:
      return null
  }
}
