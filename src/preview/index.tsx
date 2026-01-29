import { createRoot, type Root } from 'react-dom/client'
import { App } from './PreviewPage'
import type { Page, Section, DataFetcher, ServerData } from './types'
import previewStyles from './preview.css?inline'

export type {
  Page,
  Section,
  SectionItem,
  DataFetcher,
  ServerData,
} from './types'

export type PreviewAction =
  | { type: 'addSection'; index: number }
  | { type: 'focusPrevious'; currentIndex: number }
  | { type: 'focusNext'; currentIndex: number }

export type PreviewEventMap = {
  change: Page
  action: PreviewAction
}

export type InitializeOptions<TRequest = string[], TResponse = ServerData> = {
  container: string
  padding?: number
  dataFetcher?: DataFetcher<TRequest, TResponse>
}

const createEmptySection = (): Section => ({
  title: '새 섹션',
  options: {},
  items: [],
})

export type Preview = ReturnType<typeof createPreview>

export const createPreview = <
  TRequest = string[],
  TResponse extends ServerData = ServerData,
>() => {
  let iframe: HTMLIFrameElement | null = null
  let root: Root | null = null
  let currentPage: Page | null = null
  let highlightedIndex: number | null = null
  let dataFetcher: DataFetcher<TRequest, TResponse> | null = null

  // Event listeners
  const changeListeners = new Set<(data: Page) => void>()
  const actionListeners = new Set<(data: PreviewAction) => void>()

  const emitChange = (data: Page) => {
    changeListeners.forEach((fn) => fn(data))
  }

  const emitAction = (data: PreviewAction) => {
    actionListeners.forEach((fn) => fn(data))
  }

  const rerender = () => {
    if (!root || !currentPage) return
    root.render(
      <App
        page={currentPage}
        highlightedIndex={highlightedIndex}
        dataFetcher={dataFetcher}
        onAddSection={(index) => emitAction({ type: 'addSection', index })}
        onFocusPrevious={(index) =>
          emitAction({ type: 'focusPrevious', currentIndex: index })
        }
        onFocusNext={(index) =>
          emitAction({ type: 'focusNext', currentIndex: index })
        }
      />,
    )
  }

  return {
    initialize: (options: InitializeOptions<TRequest, TResponse>) => {
      const container = document.querySelector(options.container)
      if (!container) {
        console.error(`Container not found: ${options.container}`)
        return
      }

      // dataFetcher 저장
      if (options.dataFetcher) {
        dataFetcher = options.dataFetcher
      }

      iframe = document.createElement('iframe')
      iframe.style.width = '100%'
      iframe.style.height = '100%'
      iframe.style.border = 'none'

      container.appendChild(iframe)

      const iframeDoc = iframe.contentDocument
      if (!iframeDoc) {
        console.error('Failed to access iframe document')
        return
      }

      const padding = options.padding ?? 0
      iframeDoc.open()
      iframeDoc.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>${previewStyles}</style>
          </head>
          <body style="margin: 0; padding: ${padding}px;" class="bg-gray-200 size-full">
            <div id="root"></div>
          </body>
        </html>
      `)
      iframeDoc.close()

      const rootElement = iframeDoc.getElementById('root')
      if (rootElement) {
        root = createRoot(rootElement)
      }
    },

    on: <K extends keyof PreviewEventMap>(
      event: K,
      listener: (data: PreviewEventMap[K]) => void,
    ) => {
      if (event === 'change') {
        changeListeners.add(listener as (data: Page) => void)
      } else if (event === 'action') {
        actionListeners.add(listener as (data: PreviewAction) => void)
      }
    },

    off: <K extends keyof PreviewEventMap>(
      event: K,
      listener: (data: PreviewEventMap[K]) => void,
    ) => {
      if (event === 'change') {
        changeListeners.delete(listener as (data: Page) => void)
      } else if (event === 'action') {
        actionListeners.delete(listener as (data: PreviewAction) => void)
      }
    },

    render: (page: Page) => {
      if (!root) {
        console.error('Preview not initialized. Call initialize() first.')
        return
      }
      currentPage = page
      highlightedIndex = null
      rerender()
    },

    highlight: (index: number | null) => {
      if (!iframe?.contentDocument) {
        console.error('Preview not initialized.')
        return
      }

      highlightedIndex = index
      rerender()

      if (index !== null) {
        const section = iframe.contentDocument.querySelector(
          `[data-section-index="${index}"]`,
        )
        section?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    },

    addItem: (index: number) => {
      if (!currentPage) {
        console.error('No page rendered. Call render() first.')
        return
      }

      const newItems = [...currentPage.items]
      newItems.splice(index, 0, createEmptySection())
      currentPage = { ...currentPage, items: newItems }

      rerender()
      emitChange(currentPage)
    },

    removeItem: (index: number) => {
      if (!currentPage) {
        console.error('No page rendered. Call render() first.')
        return
      }

      const newItems = currentPage.items.filter((_, i) => i !== index)
      currentPage = { ...currentPage, items: newItems }

      if (highlightedIndex !== null) {
        if (highlightedIndex === index) {
          highlightedIndex = null
        } else if (highlightedIndex > index) {
          highlightedIndex--
        }
      }

      rerender()
      emitChange(currentPage)
    },

    destroy: () => {
      root?.unmount()
      iframe?.remove()
      iframe = null
      root = null
      currentPage = null
      highlightedIndex = null
      changeListeners.clear()
      actionListeners.clear()
    },
  }
}
