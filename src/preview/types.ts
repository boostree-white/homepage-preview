export type Page = {
  title: string
  url: string
  seo: Record<string, unknown>
  items: Section[]
}

export type Section = {
  title: string
  options: {
    layout?: 'left' | 'center' | 'right'
    background?: string
    padding?: 'none' | 'sm' | 'md' | 'lg'
    columns?: number
  }
  items: SectionItem[]
}

export type SectionItem = {
  type: string
  options: Record<string, unknown>
}

// DataFetcher 제네릭 타입
export type DataFetcher<TRequest = string[], TResponse = Record<string, unknown>> = (
  components: TRequest,
) => Promise<TResponse>

// 서버 데이터 타입 (컴포넌트별로 데이터 매핑)
export type ServerData = Record<string, unknown>
