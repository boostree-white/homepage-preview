# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

홈페이지 템플릿 미리보기 및 편집 시스템 POC. iframe 기반 프리뷰 SDK와 UI 컴포넌트 라이브러리로 구성.

## Development Commands

```bash
pnpm dev              # Vite dev server
pnpm build            # TypeScript check + Vite build
pnpm storybook        # Storybook on port 6006
pnpm lint             # ESLint
pnpm format           # Prettier
pnpm vitest run       # Run tests once
```

## Architecture

### Core Modules

**Preview SDK** (`src/preview/`)
- `createPreview()` - iframe 생성, 상태 관리, 이벤트 발행
- `PreviewPage.tsx` - iframe 내부 렌더링, 아이템 타입별 switch문
- `types.ts` - Page, Section, SectionItem 타입

**UI Components** (`src/components/`)
- 순수 프레젠테이션 컴포넌트 (Common, ProductCard, Testimonial, Contact)
- `transform.ts` - 서버 데이터 → Props 변환 (제네릭 타입 추론)

**Editor App** (`src/App.tsx`)
- 편집 UI, 페이지 상태 관리, Preview SDK 연동

### Key Patterns

**dataFetcher 주입**: Preview SDK가 API에 의존하지 않도록 fetcher 함수 주입
```typescript
preview.initialize({
  container: '#preview-container',
  dataFetcher: async (components) => api.get('/data', { components }),
})
```

**Section 구조**: 섹션은 레이아웃 컨테이너, 아이템이 콘텐츠 결정
```typescript
type Section = {
  title: string
  options: { layout?, background?, padding?, columns? }
  items: SectionItem[]  // 아이템 타입(heading, button, product-card 등)이 실제 콘텐츠
}
```

**Transform 함수**: 서버 데이터 → 컴포넌트 Props 변환 (타입 파라미터로 반환 타입 추론)
```typescript
const products = transformSectionItem(data, 'product-card')
// 타입: ProductCardProps[] | null
```

### Adding New Item Type

1. `src/components/`에 컴포넌트 생성
2. `src/preview/PreviewPage.tsx`의 `renderSectionItem` switch문에 case 추가
3. 서버 데이터 필요시 `src/components/transform.ts`에 transform 함수 추가
4. `src/App.tsx`의 `ITEM_TYPES`, `getOptionFields`에 타입 정의 추가

## Code Style

- Prettier: single quotes, no semicolons, 2-space indent
- TypeScript strict mode
- Tailwind CSS 4 for styling
