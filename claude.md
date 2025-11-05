# 물김 구매 내역 관리 시스템

## 프로젝트 개요
물김(김 원재료) 구매 내역을 체계적으로 기록하고 관리하는 웹 애플리케이션입니다.

## 기술 스택
- **프레임워크**: Next.js 16.0.0 (App Router)
- **언어**: TypeScript 5
- **UI 라이브러리**: React 19.2.0
- **스타일링**: Tailwind CSS 4.1.9
- **UI 컴포넌트**: Radix UI
- **폼 관리**: React Hook Form + Zod
- **아이콘**: Lucide React
- **테마**: next-themes
- **분석**: Vercel Analytics

## 프로젝트 구조

```
auction_management/
├── app/                          # Next.js App Router
│   ├── layout.tsx               # 루트 레이아웃 (폰트, 메타데이터 설정)
│   ├── page.tsx                 # 메인 페이지
│   └── globals.css              # 전역 스타일
│
├── components/                   # React 컴포넌트
│   ├── purchase-record-form.tsx # 구매 내역 입력 폼 (메인 기능)
│   ├── theme-provider.tsx       # 테마 프로바이더
│   └── ui/                      # Shadcn UI 컴포넌트 라이브러리
│       ├── accordion.tsx
│       ├── alert-dialog.tsx
│       ├── alert.tsx
│       ├── aspect-ratio.tsx
│       ├── avatar.tsx
│       ├── badge.tsx
│       ├── breadcrumb.tsx
│       ├── button.tsx
│       ├── button-group.tsx
│       ├── calendar.tsx
│       ├── card.tsx
│       ├── carousel.tsx
│       ├── chart.tsx
│       ├── checkbox.tsx
│       ├── collapsible.tsx
│       ├── command.tsx
│       ├── context-menu.tsx
│       ├── dialog.tsx
│       ├── drawer.tsx
│       ├── dropdown-menu.tsx
│       ├── empty.tsx
│       ├── field.tsx
│       ├── form.tsx
│       ├── hover-card.tsx
│       ├── input.tsx
│       ├── input-group.tsx
│       ├── input-otp.tsx
│       ├── item.tsx
│       ├── kbd.tsx
│       ├── label.tsx
│       ├── menubar.tsx
│       ├── navigation-menu.tsx
│       ├── pagination.tsx
│       ├── popover.tsx
│       ├── progress.tsx
│       ├── radio-group.tsx
│       ├── resizable.tsx
│       ├── scroll-area.tsx
│       ├── select.tsx
│       ├── separator.tsx
│       ├── sheet.tsx
│       ├── sidebar.tsx
│       ├── skeleton.tsx
│       ├── slider.tsx
│       ├── sonner.tsx
│       ├── spinner.tsx
│       ├── switch.tsx
│       ├── table.tsx
│       ├── tabs.tsx
│       ├── textarea.tsx
│       ├── toast.tsx
│       ├── toaster.tsx
│       ├── toggle.tsx
│       ├── toggle-group.tsx
│       ├── tooltip.tsx
│       ├── use-mobile.tsx
│       └── use-toast.ts
│
├── hooks/                        # 커스텀 React Hooks
│   ├── use-mobile.ts            # 모바일 감지
│   └── use-toast.ts             # 토스트 알림
│
├── lib/                          # 유틸리티 함수
│   └── utils.ts                 # 공통 유틸리티 (cn 함수 등)
│
├── public/                       # 정적 파일
│
├── styles/                       # 추가 스타일
│
├── components.json              # Shadcn UI 설정
├── next.config.mjs              # Next.js 설정
├── package.json                 # 프로젝트 의존성
├── postcss.config.mjs           # PostCSS 설정
├── tsconfig.json                # TypeScript 설정
└── .gitignore                   # Git 제외 파일
```

## 주요 기능

### 1. 구매 내역 입력 폼 ([components/purchase-record-form.tsx](components/purchase-record-form.tsx))

#### 기본 정보
- 구매일자
- 구매자
- 중개인
- 구매장소
- 물김 종류 (돌김, 재래김, 파래김, 매생이) - 다중 선택

#### 매입 정보
- 구매방식 (직접구매, 위탁구매, 경매, 계약재배) - 다중 선택
- 생산자명
- 증빙문서 여부

#### 물량/가격 정보
- 구매수량 (망)
- 1망당 무게 (kg)
- 단가 (원)
- 총액 (원)
- 납품처 및 수량 (동적으로 추가/삭제 가능)

#### 품질평가 정보
- 색상 (상/중/하)
- 점도 (상/중/하)
- 구멍기 (상/중/하)
- 기타 의견

#### 환경 정보
- 날씨 (맑음/흐림/비/눈)
- 최고기온 (°C)
- 보관/운송 소요시간 (시작 시간 → 종료 시간 = 자동 계산)

#### 비고
- 비고사항 (추가 정보 및 특이사항)

## 주요 기능 구현

### 동적 납품처 관리
```typescript
const [deliveryDestinations, setDeliveryDestinations] = useState<Array<{ name: string; quantity: string }>>([
  { name: "", quantity: "" },
])

const addDeliveryDestination = () => {
  setDeliveryDestinations([...deliveryDestinations, { name: "", quantity: "" }])
}

const removeDeliveryDestination = (index: number) => {
  setDeliveryDestinations(deliveryDestinations.filter((_, i) => i !== index))
}
```

### 운송 소요시간 자동 계산
```typescript
const calculateTransportDuration = () => {
  // 시작 시간과 종료 시간을 입력받아 소요시간을 계산
  // 자정을 넘는 경우도 처리
}
```

### 다중 선택 체크박스
- 물김 종류 선택
- 구매방식 선택

## 스타일링

### Tailwind CSS 구성
- **다크/라이트 모드 지원**
- **반응형 디자인** (모바일, 태블릿, 데스크톱)
- **커스텀 컬러 스키마**
- **Shadcn UI 디자인 시스템**

### 주요 디자인 요소
- 카드 기반 섹션 분할
- 아이콘을 활용한 직관적인 UI
- 일관된 간격과 타이포그래피
- 부드러운 애니메이션

## 개발 명령어

```bash
# 개발 서버 실행
pnpm dev

# 프로덕션 빌드
pnpm build

# 프로덕션 서버 실행
pnpm start

# 린트 실행
pnpm lint
```

## 설정 파일

### TypeScript 설정 ([tsconfig.json](tsconfig.json))
- Path alias: `@/*` → 루트 디렉토리
- Strict 모드 활성화
- JSX preserve (Next.js가 처리)

### Next.js 설정 ([next.config.mjs](next.config.mjs))
- TypeScript 빌드 에러 무시
- 이미지 최적화 비활성화

## 향후 개선 사항

### 백엔드 통합
- [ ] 데이터베이스 연동 (Prisma + PostgreSQL/MySQL)
- [ ] API 엔드포인트 구현
- [ ] 데이터 저장 및 조회 기능

### 추가 기능
- [ ] 구매 내역 목록 보기
- [ ] 검색 및 필터링
- [ ] 통계 및 리포트 생성
- [ ] CSV/Excel 내보내기
- [ ] 사용자 인증 및 권한 관리
- [ ] 파일 업로드 (증빙문서)

### UX 개선
- [ ] 폼 유효성 검사 (Zod schema)
- [ ] 자동 저장 기능
- [ ] 토스트 알림
- [ ] 로딩 상태 표시
- [ ] 에러 핸들링

## 파일 참조

### 핵심 파일
- 메인 페이지: [app/page.tsx](app/page.tsx)
- 레이아웃: [app/layout.tsx](app/layout.tsx)
- 구매 폼: [components/purchase-record-form.tsx](components/purchase-record-form.tsx)
- 전역 스타일: [app/globals.css](app/globals.css)
- 유틸리티: [lib/utils.ts](lib/utils.ts)

### 설정 파일
- [package.json](package.json) - 의존성 관리
- [tsconfig.json](tsconfig.json) - TypeScript 설정
- [next.config.mjs](next.config.mjs) - Next.js 설정
- [components.json](components.json) - Shadcn UI 설정

## 라이브러리 의존성

### UI/스타일링
- Radix UI - 접근성이 뛰어난 헤드리스 UI 컴포넌트
- Tailwind CSS - 유틸리티 우선 CSS 프레임워크
- Lucide React - 아이콘 라이브러리
- class-variance-authority - 조건부 스타일링
- tailwind-merge - Tailwind 클래스 병합

### 폼 관리
- React Hook Form - 폼 상태 관리
- Zod - 스키마 검증
- @hookform/resolvers - React Hook Form + Zod 통합

### 날짜/시간
- date-fns - 날짜 조작 및 포맷팅
- react-day-picker - 날짜 선택기

### 기타
- next-themes - 테마 전환
- sonner - 토스트 알림
- recharts - 차트 라이브러리
- cmdk - 커맨드 메뉴
- embla-carousel-react - 캐러셀
- vaul - 드로어 컴포넌트

## 프로젝트 상태

현재 프론트엔드 UI가 완성된 상태이며, 백엔드 연동이 필요합니다.
폼 제출 시 콘솔 로그만 출력되며 실제 데이터 저장은 구현되지 않았습니다.
