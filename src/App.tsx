import { useEffect, useRef, useState } from 'react'
import {
  createPreview,
  type Page,
  type Preview,
  type PreviewAction,
} from './preview'

const initialPage: Page = {
  title: '내 홈페이지',
  url: '/home',
  seo: {},
  items: [
    {
      title: '히어로 섹션',
      options: { layout: 'center' },
      items: [
        { type: 'heading', options: { text: '환영합니다' } },
        { type: 'text', options: { text: '우리 서비스를 소개합니다' } },
        { type: 'button', options: { text: '시작하기' } },
      ],
    },
    {
      title: '서비스 소개',
      options: {},
      items: [
        { type: 'card', options: { title: '서비스 1' } },
        { type: 'card', options: { title: '서비스 2' } },
        { type: 'card', options: { title: '서비스 3' } },
      ],
    },
    {
      title: '고객 후기',
      options: {},
      items: [
        { type: 'testimonial', options: { name: '김철수' } },
        { type: 'testimonial', options: { name: '이영희' } },
      ],
    },
    {
      title: '연락처',
      options: {},
      items: [
        { type: 'contact-form', options: {} },
        { type: 'map', options: {} },
      ],
    },
  ],
}

function App() {
  const [page, setPage] = useState<Page>(initialPage)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const previewRef = useRef<Preview>(createPreview())

  // Initialize preview (once)
  useEffect(() => {
    const preview = previewRef.current
    preview.initialize({
      container: '#preview-container',
      padding: 16,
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
          setSelectedIndex(action.currentIndex - 1)
          break
        case 'focusNext':
          setSelectedIndex(action.currentIndex + 1)
          break
      }
    }

    preview.on('action', handleAction)
    return () => preview.off('action', handleAction)
  }, [])

  const handleAddSection = (index: number) => {
    previewRef.current.addItem(index)
    previewRef.current.highlight(index)
  }

  const handleRemoveSection = (index: number) => {
    previewRef.current.removeItem(index)
    if (selectedIndex === index) {
      setSelectedIndex(null)
    }
  }

  const handleUpdateSectionTitle = (index: number, title: string) => {
    setPage((prev) => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === index ? { ...item, title } : item,
      ),
    }))
  }

  useEffect(() => {
    previewRef.current.render(page)
  }, [page])

  useEffect(() => {
    if (selectedIndex !== null) {
      previewRef.current.highlight(selectedIndex)
    }
  }, [selectedIndex])

  return (
    <div className="flex h-screen">
      {/* Left Panel - Editor */}
      <div className="w-80 border-r border-gray-200 flex flex-col bg-white">
        <div className="p-4 border-b border-gray-200">
          <h1 className="text-lg font-bold">페이지 편집</h1>
          <input
            type="text"
            value={page.title}
            onChange={(e) =>
              setPage((prev) => ({ ...prev, title: e.target.value }))
            }
            className="mt-2 w-full px-3 py-2 border border-gray-300 rounded text-sm"
            placeholder="페이지 제목"
          />
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-600">섹션 목록</h2>
            <button
              onClick={() => handleAddSection(page.items.length)}
              className="text-xs px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              + 섹션 추가
            </button>
          </div>

          <div className="space-y-2">
            {page.items.map((section, index) => (
              <div
                key={index}
                className={`p-3 rounded border cursor-pointer transition-all ${
                  selectedIndex === index
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedIndex(index)}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-400">
                    섹션 {index + 1}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleRemoveSection(index)
                    }}
                    className="text-xs text-red-500 hover:text-red-700"
                  >
                    삭제
                  </button>
                </div>
                <input
                  type="text"
                  value={section.title}
                  onChange={(e) =>
                    handleUpdateSectionTitle(index, e.target.value)
                  }
                  onClick={(e) => e.stopPropagation()}
                  className="w-full px-2 py-1 text-sm border border-gray-200 rounded"
                  placeholder="섹션 제목"
                />
                <div className="mt-2 text-xs text-gray-500">
                  {section.items.length}개 항목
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

      {/* Right Panel - Preview */}
      <div className="flex-1 bg-gray-100">
        <div id="preview-container" className="w-full h-full" />
      </div>
    </div>
  )
}

export default App
