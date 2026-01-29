# Homepage Preview

홈페이지 템플릿 미리보기 및 편집 시스템 POC

## 프로젝트 구조

```
src/
├── preview/                    # Preview SDK (라이브러리 코어)
│   ├── index.tsx              # createPreview() 팩토리 함수
│   ├── PreviewPage.tsx        # iframe 내부 렌더링 컴포넌트
│   ├── types.ts               # Page, Section, SectionItem 타입 정의
│   └── preview.css            # 프리뷰 전용 스타일
│
├── components/                 # UI 컴포넌트 라이브러리
│   ├── Common/                # 공통 UI 요소 (Heading, Text, Button, Image)
│   ├── ProductCard/           # 상품 카드 컴포넌트
│   ├── Testimonial/           # 후기 컴포넌트
│   ├── Contact/               # 문의 폼, 지도 컴포넌트
│   ├── Hero/                  # 히어로 섹션 (현재 미사용)
│   ├── transform.ts           # 서버 데이터 → Props 변환 함수
│   └── index.ts               # 컴포넌트 export
│
├── App.tsx                    # 데모 앱 (편집 UI)
└── main.tsx                   # 엔트리포인트
```

## 아키텍처 설계 결정

### 1. iframe 기반 미리보기

**결정**: 프리뷰를 iframe 내부에서 렌더링

**이유**:
- CSS 격리: 편집 UI와 프리뷰 스타일이 충돌하지 않음
- 독립적인 React 트리: 편집 UI와 프리뷰가 별도의 상태 관리
- 실제 배포 환경과 유사한 렌더링 결과

**트레이드오프**:
- iframe ↔ 부모 간 통신 복잡도 증가
- 디버깅이 다소 어려움

### 2. dataFetcher 주입 패턴

**결정**: `initialize()` 시점에 데이터 fetcher 함수를 주입

```typescript
preview.initialize({
  container: '#preview-container',
  dataFetcher: async (components) => {
    return await api.get('/preview-data', { components })
  },
})
```

**이유**:
- Preview SDK가 특정 API 구조에 의존하지 않음
- 소비자(consumer)가 자신의 백엔드에 맞게 구현 가능
- 테스트 시 mock 함수 주입 용이

### 3. 섹션 타입 제거 → 섹션 옵션으로 단순화

**결정**: `section.type` 필드를 제거하고, 섹션은 공통 옵션만 보유

```typescript
// Before
type Section = {
  type: 'hero' | 'product-card' | 'testimonial'
  title: string
  options: Record<string, unknown>
  items: SectionItem[]
}

// After
type Section = {
  title: string
  options: {
    layout?: 'left' | 'center' | 'right'
    background?: string
    padding?: 'none' | 'sm' | 'md' | 'lg'
    columns?: number
  }
  items: SectionItem[]
}
```

**이유**:
- 섹션은 아이템들의 컨테이너일 뿐, 콘텐츠 유형은 아이템이 결정
- 레이아웃 옵션(정렬, 패딩, 컬럼, 배경색)은 모든 섹션에 공통 적용
- 불필요한 타입 분기 제거로 코드 단순화

### 4. Transform 함수 중앙화

**결정**: 서버 데이터 → Props 변환 로직을 `transform.ts`에 집중

```typescript
// 제네릭 타입 추론
const products = transformSectionItem(data, 'product-card')
// products 타입이 ProductCardProps[] | null로 자동 추론
```

**이유**:
- 서버 API 스키마와 컴포넌트 Props 간의 매핑을 한 곳에서 관리
- 타입 안전성: 타입 파라미터로 반환 타입 자동 추론
- API 변경 시 영향 범위 최소화

### 5. 아이템 렌더링 switch문

**결정**: PreviewPage에서 `item.type`에 따른 switch문으로 컴포넌트 렌더링

```typescript
switch (item.type) {
  case 'heading':
    return <Heading text={item.options.text} size={item.options.size} />
  case 'product-card':
    const products = transformSectionItem(data, 'product-card')
    return products?.map((p) => <ProductCard {...p} />)
  // ...
}
```

**이유**:
- 명시적인 컴포넌트 매핑 (registry 패턴 대비 가독성 우수)
- 타입별 특수 처리 용이 (예: product-card는 transform 필요)
- 번들 최적화: 사용하지 않는 컴포넌트는 tree-shaking 가능

**트레이드오프**:
- 새 아이템 타입 추가 시 switch문 수정 필요
- 컴포넌트 수가 많아지면 switch문이 비대해질 수 있음

## 관심사 분리 분석

### 잘 분리된 부분

| 레이어 | 책임 | 파일 |
|--------|------|------|
| **Preview SDK** | iframe 생성, 상태 관리, 이벤트 발행 | `preview/index.tsx` |
| **Page Renderer** | 페이지/섹션/아이템 렌더링 | `preview/PreviewPage.tsx` |
| **Transform** | 서버 데이터 → Props 변환 | `components/transform.ts` |
| **UI Components** | 순수 프레젠테이션 | `components/**/*.tsx` |
| **Editor App** | 편집 UI, 사용자 인터랙션 | `App.tsx` |

### 개선이 필요한 부분

1. **PreviewPage의 비대화**
   - 현재 모든 아이템 타입의 렌더링 로직이 한 파일에 존재
   - 아이템 렌더러를 별도 모듈로 분리 권장

2. **Transform 함수 확장성**
   - 현재 `product-card`만 구현됨
   - 다른 아이템 타입의 transform 추가 필요

3. **타입 정의 위치**
   - `SectionItem.options`가 `Record<string, unknown>`으로 느슨함
   - 아이템 타입별 옵션 타입 정의 필요

## 라이브러리화 고려사항

### 패키지 분리 전략

```
@myorg/preview-core         # Preview SDK (iframe, 상태관리)
@myorg/preview-components   # UI 컴포넌트 라이브러리
@myorg/preview-transforms   # 서버 데이터 변환 유틸
```

### 해결해야 할 과제

#### 1. 컴포넌트 확장성

현재 아이템 타입은 PreviewPage switch문에 하드코딩됨. 라이브러리화 시:

```typescript
// 소비자가 커스텀 렌더러 등록 가능하도록
preview.registerItemRenderer('custom-widget', (item, data) => {
  return <CustomWidget {...item.options} />
})
```

#### 2. 스타일 커스터마이징

현재 Tailwind CSS에 의존. 라이브러리 사용자가:
- 자체 디자인 시스템 적용
- CSS 변수로 테마 커스터마이징
- 스타일 오버라이드

#### 3. Transform 함수 확장

```typescript
// 소비자가 자체 transform 등록
preview.registerTransform('custom-item', (serverData) => {
  return { /* props */ }
})
```

#### 4. 타입 안전성 강화

```typescript
// 아이템 타입별 옵션 타입 정의
type ItemOptionsMap = {
  heading: { text: string; size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' }
  button: { text: string; color?: 'blue' | 'green' | 'red' }
  // ...
}

type SectionItem<T extends keyof ItemOptionsMap = keyof ItemOptionsMap> = {
  type: T
  options: ItemOptionsMap[T]
}
```

### 번들링 고려사항

1. **ESM/CJS 듀얼 빌드**: 다양한 환경 지원
2. **CSS 처리**: CSS-in-JS 또는 별도 CSS 파일 제공
3. **Peer Dependencies**: React, React Query는 peer로 설정
4. **Tree Shaking**: 사용하지 않는 컴포넌트 제거 가능하도록

## 기술 스택

- React 19 + TypeScript 5.9
- Vite 7.2 (빌드)
- Tailwind CSS 4 (스타일)
- TanStack Query v5 (데이터 fetching)
- Storybook 10.2 (컴포넌트 문서화)

## 명령어

```bash
pnpm dev          # 개발 서버 실행
pnpm build        # 프로덕션 빌드
pnpm storybook    # Storybook 실행
pnpm lint         # 린트 검사
pnpm format       # 코드 포맷팅
```

## 향후 개선 방향

1. **아이템 렌더러 분리**: `PreviewPage`에서 아이템 렌더링 로직 모듈화
2. **옵션 타입 강화**: 아이템별 옵션 타입 정의
3. **드래그 앤 드롭**: 섹션/아이템 순서 변경 UI
4. **Undo/Redo**: 편집 히스토리 관리
5. **실시간 협업**: 멀티 유저 편집 지원
6. **반응형 프리뷰**: 모바일/태블릿/데스크톱 뷰포트 전환
