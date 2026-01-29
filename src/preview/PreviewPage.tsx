import type { DataFetcher, Page } from './types'
import {
  QueryClient,
  QueryClientProvider,
  skipToken,
  useQuery,
} from '@tanstack/react-query'
import { transformSectionItem } from '../components/transform'
import {
  ProductCard,
  Heading,
  Text,
  Button,
  Image,
  Testimonial,
  ContactForm,
  Map,
} from '../components'

type AppProps = {
  page: Page
  highlightedIndex?: number | null
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  dataFetcher?: DataFetcher<any, any> | null
  onAddSection?: (index: number) => void
  onFocusPrevious?: (currentIndex: number) => void
  onFocusNext?: (currentIndex: number) => void
}

export function Page({
  page,
  highlightedIndex,
  dataFetcher,
  onAddSection,
  onFocusPrevious,
  onFocusNext,
}: AppProps) {
  const itemTypes = page.items.flatMap((section) =>
    section.items.map((item) => item.type),
  )

  const { data, isFetching, status } = useQuery({
    queryKey: ['preview-data', ...itemTypes],
    queryFn: dataFetcher ? () => dataFetcher(itemTypes) : skipToken,
  })

  if (status === 'pending') {
    return <div>Pending</div>
  }

  if (status === 'error') {
    return <div>Error</div>
  }

  const renderSectionItem = (
    item: { type: string; options: Record<string, unknown> },
    idx: number,
  ) => {
    switch (item.type) {
      case 'product-card': {
        const products = transformSectionItem(data, 'product-card')
        return products?.map((p, i) => (
          <ProductCard key={`${idx}-${i}`} {...p} />
        ))
      }
      case 'heading':
        return (
          <Heading
            key={idx}
            text={String(item.options.text || '제목')}
            size={item.options.size as 'sm' | 'md' | 'lg' | 'xl' | '2xl'}
          />
        )
      case 'text':
        return (
          <Text
            key={idx}
            text={String(item.options.text || '텍스트')}
            color={item.options.color as 'gray' | 'black' | 'white'}
          />
        )
      case 'button':
        return (
          <Button
            key={idx}
            text={String(item.options.text || '버튼')}
            color={item.options.color as 'blue' | 'green' | 'red' | 'gray'}
          />
        )
      case 'image':
        return (
          <Image
            key={idx}
            src={String(item.options.src || 'https://picsum.photos/400/300')}
            alt={String(item.options.alt || '')}
          />
        )
      case 'testimonial':
        return (
          <Testimonial
            key={idx}
            name={String(item.options.name || '고객')}
            rating={Number(item.options.rating) || 5}
            comment={String(item.options.comment || '좋은 서비스입니다!')}
            avatar={item.options.avatar as string | undefined}
          />
        )
      case 'contact-form':
        return (
          <ContactForm
            key={idx}
            fields={String(item.options.fields || 'name,email,message')}
          />
        )
      case 'map':
        return (
          <Map key={idx} address={String(item.options.address || '서울시 강남구')} />
        )
      default:
        return null
    }
  }

  const getLayoutClasses = (layout?: 'left' | 'center' | 'right') => {
    switch (layout) {
      case 'left':
        return 'items-start text-left'
      case 'right':
        return 'items-end text-right'
      case 'center':
      default:
        return 'items-center text-center'
    }
  }

  const getPaddingClasses = (padding?: 'none' | 'sm' | 'md' | 'lg') => {
    switch (padding) {
      case 'none':
        return 'p-0'
      case 'sm':
        return 'p-2'
      case 'lg':
        return 'p-8'
      case 'md':
      default:
        return 'p-4'
    }
  }

  const getGridClasses = (columns?: number) => {
    if (!columns || columns <= 1) return ''
    switch (columns) {
      case 2:
        return 'grid grid-cols-1 sm:grid-cols-2 gap-4'
      case 3:
        return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
      case 4:
        return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'
      default:
        return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
    }
  }

  return (
    <div className="relative min-h-screen bg-white">
      {isFetching && (
        <div className="absolute inset-0 bg-white/50 flex items-center justify-center z-10">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      <h1 className="text-2xl font-bold p-4">{page.title}</h1>
      {page.items.map((section, index) => {
        const isHighlighted = highlightedIndex === index
        const isFirst = index === 0
        const isLast = index === page.items.length - 1

        const layoutClasses = getLayoutClasses(section.options.layout)
        const paddingClasses = getPaddingClasses(section.options.padding)
        const gridClasses = getGridClasses(section.options.columns)
        const bgStyle = section.options.background
          ? { backgroundColor: section.options.background }
          : {}

        return (
          <div
            key={index}
            data-section-index={index}
            className={`relative border-b border-gray-200 transition-all duration-300 ${paddingClasses} ${
              isHighlighted ? 'ring-2 ring-blue-500 ring-inset bg-blue-50' : ''
            }`}
            style={bgStyle}
          >
            {/* Action Panel */}
            {isHighlighted && (
              <div className="absolute top-2 right-2 flex gap-1 z-20">
                <button
                  onClick={() => onFocusPrevious?.(index)}
                  disabled={isFirst}
                  className={`px-2 py-1 text-xs rounded ${
                    isFirst
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  ↑ 이전
                </button>
                <button
                  onClick={() => onFocusNext?.(index)}
                  disabled={isLast}
                  className={`px-2 py-1 text-xs rounded ${
                    isLast
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  다음 ↓
                </button>
                <button
                  onClick={() => onAddSection?.(index + 1)}
                  className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  + 섹션 추가
                </button>
              </div>
            )}

            <h2 className="text-xl font-semibold mb-4">{section.title}</h2>

            {/* 섹션 콘텐츠 - 그리드 또는 플렉스 레이아웃 */}
            <div
              className={
                gridClasses || `flex flex-col gap-4 ${layoutClasses}`
              }
            >
              {section.items.map((item, idx) => renderSectionItem(item, idx))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

const queryClient = new QueryClient()

export function App(props: AppProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <Page {...props} />
    </QueryClientProvider>
  )
}
