import type { Page } from './types'

type PreviewPageProps = {
  page: Page
  highlightedIndex?: number | null
  onAddSection?: (index: number) => void
  onFocusPrevious?: (currentIndex: number) => void
  onFocusNext?: (currentIndex: number) => void
}

export function PreviewPage({
  page,
  highlightedIndex,
  onAddSection,
  onFocusPrevious,
  onFocusNext,
}: PreviewPageProps) {
  return (
    <div className="min-h-screen bg-white">
      <h1 className="text-2xl font-bold p-4">{page.title}</h1>
      {page.items.map((section, index) => {
        const isHighlighted = highlightedIndex === index
        const isFirst = index === 0
        const isLast = index === page.items.length - 1

        return (
          <section
            key={index}
            data-section-index={index}
            className={`relative p-4 border-b border-gray-200 transition-all duration-300 ${
              isHighlighted ? 'ring-2 ring-blue-500 ring-inset bg-blue-50' : ''
            }`}
          >
            {/* Action Panel */}
            {isHighlighted && (
              <div className="absolute top-2 right-2 flex gap-1">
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

            <h2 className="text-xl font-semibold mb-2">{section.title}</h2>
            <div className="space-y-2">
              {section.items.map((item, itemIndex) => (
                <div key={itemIndex} className="p-2 bg-gray-50 rounded">
                  {item.type}
                </div>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
