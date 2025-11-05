# 물김 구매 내역 관리 시스템

## 프로젝트 개요
물김(김 원재료) 구매 내역을 체계적으로 기록하고 관리하는 웹 애플리케이션입니다.

## 기술 스택
- **프레임워크**: Next.js 16.0.0 (App Router)
- **언어**: TypeScript 5
- **UI 라이브러리**: React 19.2.0
- **스타일링**: Tailwind CSS 4.1.9
- **UI 컴포넌트**: Radix UI
- **아이콘**: Lucide React

## 프로젝트 구조

```
auction_management/
├── app/                          # Next.js App Router
│   ├── layout.tsx               # 루트 레이아웃
│   ├── page.tsx                 # 메인 페이지
│   └── globals.css              # 전역 스타일
│
├── components/                   # React 컴포넌트
│   ├── purchase-record-form.tsx # 구매 내역 입력 폼 (메인 기능)
│   └── ui/                      # UI 컴포넌트 라이브러리
│       ├── button.tsx
│       ├── card.tsx
│       ├── checkbox.tsx
│       ├── input.tsx
│       ├── label.tsx
│       ├── radio-group.tsx
│       ├── select.tsx
│       └── textarea.tsx
│
├── lib/                          # 유틸리티 함수
│   └── utils.ts                 # 공통 유틸리티 (cn 함수)
│
├── public/                       # 정적 파일
│
├── .gitignore                   # Git 제외 파일
├── components.json              # Shadcn UI 설정
├── next.config.mjs              # Next.js 설정
├── package.json                 # 프로젝트 의존성
├── postcss.config.mjs           # PostCSS 설정
└── tsconfig.json                # TypeScript 설정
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


## 프로젝트 상태

현재 프론트엔드 UI가 완성된 상태이며, 백엔드 연동이 필요합니다.
폼 제출 시 콘솔 로그만 출력되며 실제 데이터 저장은 구현되지 않았습니다.
