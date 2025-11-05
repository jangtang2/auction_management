# 물김 구매 내역 관리 시스템

물김(김 원재료) 구매 내역을 체계적으로 기록하고 관리하는 웹 애플리케이션입니다.

## 기술 스택

- **프레임워크**: Next.js 16.0.0 (App Router)
- **언어**: TypeScript 5
- **UI**: React 19.2.0 + Tailwind CSS 4.1.9
- **데이터베이스**: Supabase (PostgreSQL)
- **UI 컴포넌트**: Radix UI

## 프로젝트 설정

### 1. 의존성 설치

```bash
pnpm install
```

### 2. Supabase 프로젝트 설정

1. [Supabase](https://supabase.com)에 가입하고 새 프로젝트를 생성합니다
2. 프로젝트 설정에서 다음 정보를 확인합니다:
   - Project URL
   - anon (public) key

### 3. 데이터베이스 테이블 생성

Supabase 대시보드의 SQL Editor에서 `database.sql` 파일의 내용을 실행합니다:

```sql
-- Users 테이블 생성
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  user_id TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 인덱스 생성
CREATE INDEX IF NOT EXISTS users_user_id_idx ON users(user_id);

-- RLS 활성화
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- 읽기 권한 설정
CREATE POLICY "Enable read access for all users" ON users
  FOR SELECT
  USING (true);

-- 샘플 데이터 삽입
INSERT INTO users (name, user_id, password) VALUES
  ('홍길동', 'hong', '1234'),
  ('김철수', 'kim', '1234'),
  ('이영희', 'lee', '1234')
ON CONFLICT (user_id) DO NOTHING;
```

### 4. 환경 변수 설정

`.env.local` 파일을 생성하고 Supabase 정보를 입력합니다:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 5. 개발 서버 실행

```bash
pnpm dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 엽니다.

## 로그인

테스트 계정:
- **아이디**: `hong` / **비밀번호**: `1234` (홍길동)
- **아이디**: `kim` / **비밀번호**: `1234` (김철수)
- **아이디**: `lee` / **비밀번호**: `1234` (이영희)

## 주요 기능

### 로그인
- Supabase를 통한 사용자 인증
- 로그인한 사용자는 자동으로 구매자로 지정됨

### 구매 내역 입력
- **기본 정보**: 구매일자, 구매자, 중개인, 구매장소, 물김 종류
- **매입 정보**: 구매방식, 생산자명, 증빙문서 여부
- **물량/가격**: 구매수량, 단가, 총액, 납품처
- **품질평가**: 색상, 점도, 구멍기, 기타 의견
- **환경 정보**: 날씨, 기온, 운송 소요시간
- **비고**: 추가 정보 및 특이사항

### 물김 종류
- 재래, 파래, 곱창, 돌김, 기타 (다중 선택 가능)
- "기타" 선택 시 직접 입력 가능

## 프로젝트 구조

```
auction_management/
├── app/                          # Next.js App Router
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/                   # React 컴포넌트
│   ├── login-form.tsx           # 로그인 폼
│   ├── purchase-record-form.tsx # 구매 내역 입력 폼
│   └── ui/                      # UI 컴포넌트
├── lib/                          # 유틸리티
│   ├── supabase.ts              # Supabase 클라이언트
│   ├── auth.ts                  # 인증 유틸
│   └── api/
│       └── auth.ts              # 로그인 API
├── database.sql                  # DB 스키마
└── .env.example                  # 환경 변수 예제
```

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

## 향후 개선 사항

- [ ] 구매 내역 저장 기능 (DB 연동)
- [ ] 구매 내역 목록 보기
- [ ] 검색 및 필터링
- [ ] 통계 및 리포트 생성
- [ ] CSV/Excel 내보내기
- [ ] 비밀번호 해싱 (bcrypt)
- [ ] 사용자 등록 기능
- [ ] 권한 관리

## 라이선스

MIT
