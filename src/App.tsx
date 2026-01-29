import { useEffect, useRef, useState } from 'react'
import {
  createPreview,
  type Page,
  type PreviewAction,
  type ServerData,
} from './preview'
import type { ProductServerData } from './components'

// Mock 데이터 (실제로는 서버에서 가져옴)
const mockProducts: ProductServerData[] = [
  {
    id: 1,
    product_name: '프리미엄 노트북',
    price_krw: 1299000,
    thumbnail_url: 'https://picsum.photos/seed/laptop/400/300',
    short_desc: '고성능 프로세서와 대용량 메모리',
  },
  {
    id: 2,
    product_name: '무선 이어폰',
    price_krw: 199000,
    thumbnail_url: 'https://picsum.photos/seed/earbuds/400/300',
    short_desc: '노이즈 캔슬링 기능 탑재',
  },
  {
    id: 3,
    product_name: '스마트워치',
    price_krw: 349000,
    thumbnail_url: 'https://picsum.photos/seed/watch/400/300',
    short_desc: '건강 모니터링 및 알림 기능',
  },
  {
    id: 4,
    product_name: '블루투스 스피커',
    price_krw: 89000,
    thumbnail_url: 'https://picsum.photos/seed/speaker/400/300',
    short_desc: '360도 서라운드 사운드',
  },
  {
    id: 5,
    product_name: '게이밍 마우스',
    price_krw: 79000,
    thumbnail_url: 'https://picsum.photos/seed/mouse/400/300',
    short_desc: 'RGB 조명과 고정밀 센서',
  },
  {
    id: 6,
    product_name: '기계식 키보드',
    price_krw: 129000,
    thumbnail_url: 'https://picsum.photos/seed/keyboard/400/300',
    short_desc: '청축 스위치, 백라이트 지원',
  },
]

// Mock dataFetcher
type AppServerData = ServerData & { products?: ProductServerData[] }

const mockDataFetcher = async (
  components: string[],
): Promise<AppServerData> => {
  console.log('Fetching data for components:', components)
  await new Promise((resolve) => setTimeout(resolve, 500))

  const data: AppServerData = {}

  if (components.includes('product-card')) {
    data.products = mockProducts
  }

  return data
}

// 사용 가능한 요소 타입
const ITEM_TYPES = [
  { value: 'heading', label: '제목' },
  { value: 'text', label: '텍스트' },
  { value: 'button', label: '버튼' },
  { value: 'image', label: '이미지' },
  { value: 'product-card', label: '상품 카드' },
  { value: 'testimonial', label: '후기 카드' },
  { value: 'contact-form', label: '문의 폼' },
  { value: 'map', label: '지도' },
] as const

const initialPage: Page = {
  title: '내 홈페이지',
  url: '/home',
  seo: {},
  items: [
    {
      title: '대문',
      options: { layout: 'center', padding: 'lg' },
      items: [
        { type: 'heading', options: { text: '환영합니다', size: 'xl' } },
        { type: 'text', options: { text: '최고의 쇼핑 경험을 제공합니다' } },
        { type: 'button', options: { text: '지금 시작하기', color: 'blue' } },
      ],
    },
    {
      title: '인기 상품',
      options: { columns: 3, padding: 'md' },
      items: [{ type: 'product-card', options: { category: 'popular' } }],
    },
    {
      title: '고객 후기',
      options: { columns: 3, padding: 'md' },
      items: [
        { type: 'testimonial', options: { name: '김철수', rating: '5' } },
        { type: 'testimonial', options: { name: '이영희', rating: '4' } },
      ],
    },
    {
      title: '문의하기',
      options: { columns: 2, padding: 'md' },
      items: [
        { type: 'contact-form', options: { fields: 'name,email,message' } },
        { type: 'map', options: { address: '서울시 강남구' } },
      ],
    },
  ],
}

function getItemLabel(type: string): string {
  return ITEM_TYPES.find((t) => t.value === type)?.label || type
}

function App() {
  const [page, setPage] = useState<Page>(initialPage)
  const [selectedSectionIndex, setSelectedSectionIndex] = useState<
    number | null
  >(null)
  const [selectedItemType, setSelectedItemType] = useState<string>('heading')
  const previewRef = useRef(createPreview<string[], AppServerData>())

  const selectedSection =
    selectedSectionIndex !== null ? page.items[selectedSectionIndex] : null

  // Initialize preview (once)
  useEffect(() => {
    const preview = previewRef.current
    preview.initialize({
      container: '#preview-container',
      padding: 16,
      dataFetcher: mockDataFetcher,
    })
    preview.render(page)

    return () => {
      preview.destroy()
    }
  }, [])

  // Sync page changes to preview
  useEffect(() => {
    previewRef.current.render(page)
  }, [page])

  // Register change listener
  useEffect(() => {
    const preview = previewRef.current
    const handleChange = (updatedPage: Page) => {
      setPage(updatedPage)
    }
    preview.on('change', handleChange)
    return () => preview.off('change', handleChange)
  }, [])

  useEffect(() => {
    const preview = previewRef.current
    const handleAction = (action: PreviewAction) => {
      switch (action.type) {
        case 'addSection':
          preview.addItem(action.index)
          preview.highlight(action.index)
          break
        case 'focusPrevious':
          setSelectedSectionIndex(action.currentIndex - 1)
          break
        case 'focusNext':
          setSelectedSectionIndex(action.currentIndex + 1)
          break
      }
    }

    preview.on('action', handleAction)
    return () => preview.off('action', handleAction)
  }, [])

  useEffect(() => {
    if (selectedSectionIndex !== null) {
      previewRef.current.highlight(selectedSectionIndex)
    }
  }, [selectedSectionIndex])

  const handleAddSection = () => {
    setPage((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          title: '새 섹션',
          options: { padding: 'md' },
          items: [],
        },
      ],
    }))
    setSelectedSectionIndex(page.items.length)
  }

  const handleRemoveSection = (index: number) => {
    setPage((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }))
    if (selectedSectionIndex === index) {
      setSelectedSectionIndex(null)
    } else if (selectedSectionIndex !== null && selectedSectionIndex > index) {
      setSelectedSectionIndex(selectedSectionIndex - 1)
    }
  }

  const handleUpdateSectionTitle = (title: string) => {
    if (selectedSectionIndex === null) return
    setPage((prev) => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === selectedSectionIndex ? { ...item, title } : item,
      ),
    }))
  }

  const handleUpdateSectionOption = (
    key: 'layout' | 'background' | 'padding' | 'columns',
    value: string | number,
  ) => {
    if (selectedSectionIndex === null) return
    setPage((prev) => ({
      ...prev,
      items: prev.items.map((section, i) =>
        i === selectedSectionIndex
          ? { ...section, options: { ...section.options, [key]: value } }
          : section,
      ),
    }))
  }

  const handleAddItem = () => {
    if (selectedSectionIndex === null) return
    setPage((prev) => ({
      ...prev,
      items: prev.items.map((section, i) =>
        i === selectedSectionIndex
          ? {
              ...section,
              items: [
                ...section.items,
                { type: selectedItemType, options: {} },
              ],
            }
          : section,
      ),
    }))
  }

  const handleRemoveItem = (itemIndex: number) => {
    if (selectedSectionIndex === null) return
    setPage((prev) => ({
      ...prev,
      items: prev.items.map((section, i) =>
        i === selectedSectionIndex
          ? {
              ...section,
              items: section.items.filter((_, j) => j !== itemIndex),
            }
          : section,
      ),
    }))
  }

  const handleMoveItem = (itemIndex: number, direction: 'up' | 'down') => {
    if (selectedSectionIndex === null) return
    const newIndex = direction === 'up' ? itemIndex - 1 : itemIndex + 1

    setPage((prev) => ({
      ...prev,
      items: prev.items.map((section, i) => {
        if (i !== selectedSectionIndex) return section
        if (newIndex < 0 || newIndex >= section.items.length) return section

        const newItems = [...section.items]
        const [removed] = newItems.splice(itemIndex, 1)
        newItems.splice(newIndex, 0, removed)
        return { ...section, items: newItems }
      }),
    }))
  }

  const handleUpdateItemType = (itemIndex: number, type: string) => {
    if (selectedSectionIndex === null) return
    setPage((prev) => ({
      ...prev,
      items: prev.items.map((section, i) =>
        i === selectedSectionIndex
          ? {
              ...section,
              items: section.items.map((item, j) =>
                j === itemIndex ? { ...item, type, options: {} } : item,
              ),
            }
          : section,
      ),
    }))
  }

  const handleUpdateItemOption = (
    itemIndex: number,
    key: string,
    value: string,
  ) => {
    if (selectedSectionIndex === null) return
    setPage((prev) => ({
      ...prev,
      items: prev.items.map((section, i) =>
        i === selectedSectionIndex
          ? {
              ...section,
              items: section.items.map((item, j) =>
                j === itemIndex
                  ? { ...item, options: { ...item.options, [key]: value } }
                  : item,
              ),
            }
          : section,
      ),
    }))
  }

  // 요소 타입별 옵션 필드 정의
  const getOptionFields = (
    type: string,
  ): {
    key: string
    label: string
    type: 'text' | 'select'
    options?: string[]
  }[] => {
    switch (type) {
      case 'heading':
        return [
          { key: 'text', label: '텍스트', type: 'text' },
          {
            key: 'size',
            label: '크기',
            type: 'select',
            options: ['sm', 'md', 'lg', 'xl', '2xl'],
          },
        ]
      case 'text':
        return [
          { key: 'text', label: '텍스트', type: 'text' },
          {
            key: 'color',
            label: '색상',
            type: 'select',
            options: ['gray', 'black', 'white'],
          },
        ]
      case 'button':
        return [
          { key: 'text', label: '텍스트', type: 'text' },
          {
            key: 'color',
            label: '색상',
            type: 'select',
            options: ['blue', 'green', 'red', 'gray'],
          },
        ]
      case 'image':
        return [
          { key: 'src', label: '이미지 URL', type: 'text' },
          { key: 'alt', label: '대체 텍스트', type: 'text' },
        ]
      case 'testimonial':
        return [
          { key: 'name', label: '이름', type: 'text' },
          {
            key: 'rating',
            label: '평점',
            type: 'select',
            options: ['1', '2', '3', '4', '5'],
          },
          { key: 'comment', label: '코멘트', type: 'text' },
        ]
      case 'contact-form':
        return [{ key: 'fields', label: '필드 (콤마 구분)', type: 'text' }]
      case 'map':
        return [{ key: 'address', label: '주소', type: 'text' }]
      case 'product-card':
        return [{ key: 'category', label: '카테고리', type: 'text' }]
      default:
        return []
    }
  }

  return (
    <div className="flex h-screen">
      {/* Left Panel - Editor */}
      <div className="w-96 border-r border-gray-200 flex flex-col bg-white">
        {selectedSection ? (
          // 섹션 상세 편집 모드
          <div className="flex flex-col h-full">
            {/* 헤더 - 뒤로가기 */}
            <div className="p-4 border-b border-gray-200">
              <button
                onClick={() => setSelectedSectionIndex(null)}
                className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
              >
                <span className="mr-2">←</span>
                <span className="text-sm">섹션 목록</span>
              </button>

              {/* 섹션 제목 */}
              <div className="mb-4">
                <label className="block text-sm text-gray-600 mb-1">
                  섹션 제목
                </label>
                <input
                  type="text"
                  value={selectedSection.title}
                  onChange={(e) => handleUpdateSectionTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="섹션 제목"
                />
              </div>

              {/* 섹션 옵션들 */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                {/* 정렬 */}
                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    정렬
                  </label>
                  <select
                    value={selectedSection.options.layout || 'center'}
                    onChange={(e) =>
                      handleUpdateSectionOption(
                        'layout',
                        e.target.value as 'left' | 'center' | 'right',
                      )
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                  >
                    <option value="left">왼쪽</option>
                    <option value="center">가운데</option>
                    <option value="right">오른쪽</option>
                  </select>
                </div>

                {/* 패딩 */}
                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    패딩
                  </label>
                  <select
                    value={selectedSection.options.padding || 'md'}
                    onChange={(e) =>
                      handleUpdateSectionOption(
                        'padding',
                        e.target.value as 'none' | 'sm' | 'md' | 'lg',
                      )
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                  >
                    <option value="none">없음</option>
                    <option value="sm">작게</option>
                    <option value="md">보통</option>
                    <option value="lg">크게</option>
                  </select>
                </div>

                {/* 컬럼 수 */}
                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    컬럼 수
                  </label>
                  <select
                    value={selectedSection.options.columns || 1}
                    onChange={(e) =>
                      handleUpdateSectionOption(
                        'columns',
                        Number(e.target.value),
                      )
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                  >
                    <option value={1}>1열</option>
                    <option value={2}>2열</option>
                    <option value={3}>3열</option>
                    <option value={4}>4열</option>
                  </select>
                </div>

                {/* 배경색 */}
                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    배경색
                  </label>
                  <input
                    type="color"
                    value={selectedSection.options.background || '#ffffff'}
                    onChange={(e) =>
                      handleUpdateSectionOption('background', e.target.value)
                    }
                    className="w-full h-10 px-1 py-1 border border-gray-300 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              {/* 요소 선택 + 추가 */}
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  요소 선택
                </label>
                <div className="flex gap-2">
                  <select
                    value={selectedItemType}
                    onChange={(e) => setSelectedItemType(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                  >
                    {ITEM_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={handleAddItem}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600"
                  >
                    추가
                  </button>
                </div>
              </div>
            </div>

            {/* 요소 목록 */}
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
              {selectedSection.items.length === 0 ? (
                <div className="text-center text-gray-400 text-sm py-8">
                  요소가 없습니다.
                  <br />
                  위에서 요소를 선택하고 추가해주세요.
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedSection.items.map((item, itemIndex) => (
                    <div
                      key={itemIndex}
                      className="bg-white rounded-lg border border-gray-200 overflow-hidden"
                    >
                      {/* 요소 헤더 */}
                      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                            {itemIndex + 1}
                          </span>
                          <span className="font-medium text-gray-900">
                            {getItemLabel(item.type)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleMoveItem(itemIndex, 'up')}
                            disabled={itemIndex === 0}
                            className={`p-1 rounded ${
                              itemIndex === 0
                                ? 'text-gray-300'
                                : 'text-gray-500 hover:bg-gray-100'
                            }`}
                          >
                            ∧
                          </button>
                          <button
                            onClick={() => handleMoveItem(itemIndex, 'down')}
                            disabled={
                              itemIndex === selectedSection.items.length - 1
                            }
                            className={`p-1 rounded ${
                              itemIndex === selectedSection.items.length - 1
                                ? 'text-gray-300'
                                : 'text-gray-500 hover:bg-gray-100'
                            }`}
                          >
                            ∨
                          </button>
                          <button
                            onClick={() => handleRemoveItem(itemIndex)}
                            className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
                          >
                            🗑
                          </button>
                        </div>
                      </div>

                      {/* 요소 설정 */}
                      <div className="p-4 space-y-3">
                        {/* 타입 변경 */}
                        <div>
                          <label className="block text-sm text-gray-500 mb-1">
                            타입
                          </label>
                          <select
                            value={item.type}
                            onChange={(e) =>
                              handleUpdateItemType(itemIndex, e.target.value)
                            }
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white"
                          >
                            {ITEM_TYPES.map((type) => (
                              <option key={type.value} value={type.value}>
                                {type.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* 옵션 필드들 */}
                        {getOptionFields(item.type).map((field) => (
                          <div key={field.key}>
                            <label className="block text-sm text-gray-500 mb-1">
                              {field.label}
                            </label>
                            {field.type === 'select' ? (
                              <select
                                value={String(item.options[field.key] || '')}
                                onChange={(e) =>
                                  handleUpdateItemOption(
                                    itemIndex,
                                    field.key,
                                    e.target.value,
                                  )
                                }
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white"
                              >
                                <option value="">선택</option>
                                {field.options?.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type="text"
                                value={String(item.options[field.key] || '')}
                                onChange={(e) =>
                                  handleUpdateItemOption(
                                    itemIndex,
                                    field.key,
                                    e.target.value,
                                  )
                                }
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                                placeholder={`${field.label} 입력`}
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          // 섹션 목록 모드
          <div className="flex flex-col h-full">
            <div className="p-4 border-b border-gray-200">
              <h1 className="text-lg font-bold">페이지 편집</h1>
              <input
                type="text"
                value={page.title}
                onChange={(e) =>
                  setPage((prev) => ({ ...prev, title: e.target.value }))
                }
                className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                placeholder="페이지 제목"
              />
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-gray-600">
                  섹션 목록
                </h2>
                <button
                  onClick={handleAddSection}
                  className="text-xs px-3 py-1.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  + 섹션 추가
                </button>
              </div>

              <div className="space-y-2">
                {page.items.map((section, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-lg border border-gray-200 hover:border-blue-300 cursor-pointer transition-all bg-white"
                    onClick={() => setSelectedSectionIndex(index)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </span>
                        <div>
                          <p className="font-medium text-gray-900">
                            {section.title}
                          </p>
                          <p className="text-xs text-gray-500">
                            요소 {section.items.length}개
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-400">→</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleRemoveSection(index)
                          }}
                          className="text-gray-400 hover:text-red-500 p-1"
                        >
                          🗑
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {page.items.length === 0 && (
                <div className="text-center text-gray-400 text-sm py-8">
                  섹션이 없습니다.
                  <br />
                  섹션을 추가해주세요.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Right Panel - Preview */}
      <div className="flex-1 bg-gray-100">
        <div id="preview-container" className="w-full h-full" />
      </div>
    </div>
  )
}

export default App
