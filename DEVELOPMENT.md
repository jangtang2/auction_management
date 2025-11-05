# 개발 환경 설정 및 미리보기 가이드

## 🚀 로컬 개발 환경 설정

### 1. 필수 준비사항

```bash
# Node.js 18+ 설치 확인
node --version

# pnpm 설치 (없을 경우)
npm install -g pnpm
```

### 2. 프로젝트 설정

```bash
# 의존성 설치
pnpm install

# 환경 변수 파일 생성
cp .env.example .env.local
```

### 3. Supabase 프로젝트 설정

#### 3-1. Supabase 프로젝트 생성
1. https://supabase.com 접속
2. "New Project" 클릭
3. 프로젝트 정보 입력:
   - Name: `auction-management`
   - Database Password: (강력한 비밀번호)
   - Region: `Northeast Asia (Seoul)`
4. 프로젝트 생성 완료 (2-3분 소요)

#### 3-2. 데이터베이스 스키마 생성
1. Supabase Dashboard → SQL Editor
2. `supabase-schema.sql` 파일 내용 복사
3. SQL Editor에 붙여넣기
4. "Run" 버튼 클릭하여 실행

#### 3-3. Storage 버킷 생성
1. Supabase Dashboard → Storage
2. "New bucket" 클릭
3. 버킷 정보 입력:
   - Name: `purchase-documents`
   - Public bucket: ✅ (체크)
4. "Create bucket" 클릭

#### 3-4. Storage 정책 설정
```sql
-- Storage → purchase-documents → Policies → New Policy

-- 인증된 사용자 업로드 허용
CREATE POLICY "Authenticated users can upload documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'purchase-documents');

-- 인증된 사용자 읽기 허용
CREATE POLICY "Authenticated users can read documents"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'purchase-documents');

-- 인증된 사용자 삭제 허용 (자신의 파일만)
CREATE POLICY "Users can delete their own documents"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'purchase-documents');
```

#### 3-5. 환경 변수 설정

Supabase Dashboard → Project Settings → API에서 다음 정보 복사:

```bash
# .env.local 파일 내용
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 4. 개발 서버 실행

```bash
# 개발 서버 시작
pnpm dev
```

브라우저에서 http://localhost:3000 접속

## 👀 개발 중 미리보기 방법

### 방법 1: 로컬 개발 서버 (추천)

가장 빠르고 간단한 방법입니다.

```bash
# 터미널에서 실행
pnpm dev

# 또는 Turbopack 사용 (더 빠른 HMR)
pnpm dev --turbo
```

**장점:**
- ⚡ 실시간 Hot Module Replacement (HMR)
- 🔄 파일 저장 시 자동 새로고침
- 🐛 에러 화면에서 바로 확인 가능
- 💻 네트워크 접속 가능: http://[내IP]:3000

**모바일에서 미리보기:**
```bash
# 터미널에 표시된 네트워크 주소 사용
- Local:        http://localhost:3000
- Network:      http://192.168.0.123:3000  ← 모바일에서 접속

# 같은 WiFi에 연결된 스마트폰에서:
# http://192.168.0.123:3000 접속
```

### 방법 2: Vercel Preview 배포

다른 사람과 공유하거나 실제 프로덕션 환경에서 테스트할 때 사용합니다.

#### 2-1. Vercel 설정

```bash
# Vercel CLI 설치 (전역)
npm install -g vercel

# Vercel 로그인
vercel login

# 프로젝트 초기 설정
vercel
```

질문에 답변:
```
? Set up and deploy "auction_management"? [Y/n] y
? Which scope do you want to deploy to? [Your Account]
? Link to existing project? [y/N] n
? What's your project's name? auction-management
? In which directory is your code located? ./
? Want to override the settings? [y/N] n
```

#### 2-2. 환경 변수 설정 (Vercel)

```bash
# 터미널에서 환경 변수 추가
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY

# 또는 Vercel Dashboard에서:
# Project Settings → Environment Variables
```

#### 2-3. Preview 배포

```bash
# 현재 브랜치 배포 (Preview)
vercel

# 배포 완료 후 URL 자동 생성:
# https://auction-management-abc123.vercel.app
```

**장점:**
- 🌐 실제 도메인으로 접속 가능
- 📱 다른 사람과 쉽게 공유
- 🔒 HTTPS 자동 적용
- 🚀 CDN을 통한 빠른 로딩
- 📊 Analytics 자동 수집

#### 2-4. Git 연동 자동 배포

```bash
# Git 저장소 초기화 (안했을 경우)
git init
git add .
git commit -m "Initial commit"

# GitHub에 푸시
git remote add origin https://github.com/username/auction-management.git
git push -u origin main

# Vercel Dashboard에서:
# 1. "Import Project" 클릭
# 2. GitHub 저장소 선택
# 3. 환경 변수 설정
# 4. Deploy 클릭

# 이후 Git push할 때마다 자동 배포!
git push origin main  → 자동으로 Preview 생성
```

### 방법 3: 터널링 도구 (ngrok, localtunnel)

로컬 서버를 외부에서 접속 가능하게 만듭니다.

```bash
# ngrok 사용
npx ngrok http 3000

# 생성된 URL로 접속:
# https://abc123.ngrok.io

# localtunnel 사용
npx localtunnel --port 3000

# 생성된 URL로 접속:
# https://funny-cat-123.loca.lt
```

**장점:**
- 🔗 로컬 서버를 외부에 공개
- 📱 실제 기기에서 테스트
- 🔔 Webhook 테스트 가능

**단점:**
- ⏱️ 세션이 끊기면 URL 변경
- 🐌 속도가 느릴 수 있음

### 방법 4: Docker 컨테이너

프로덕션 환경과 동일한 환경에서 테스트합니다.

```bash
# Dockerfile 생성 (이미 있을 경우 생략)
# 개발용 Docker Compose
docker-compose up

# 브라우저에서 http://localhost:3000 접속
```

## 🧪 개발 워크플로우

### 추천 워크플로우

```bash
# 1. 로컬 개발
pnpm dev
# → 파일 수정 및 테스트

# 2. Git 커밋
git add .
git commit -m "feat: 구매 내역 폼 연동"

# 3. Preview 배포
vercel
# → 팀원들과 공유하여 피드백

# 4. 프로덕션 배포 (완료 후)
vercel --prod
```

### 실시간 협업

```bash
# 로컬 서버 + ngrok 조합
# 터미널 1
pnpm dev

# 터미널 2
npx ngrok http 3000

# 생성된 URL을 팀원에게 공유
# https://abc123.ngrok.io
```

## 📱 모바일 디바이스 테스트

### 같은 네트워크에서

```bash
# 1. 로컬 서버 실행
pnpm dev

# 2. 터미널에 표시된 Network URL 확인
# Network: http://192.168.0.123:3000

# 3. 모바일 브라우저에서 접속
# http://192.168.0.123:3000
```

### 다른 네트워크에서

```bash
# Vercel Preview 사용 (추천)
vercel

# 또는 ngrok 사용
npx ngrok http 3000
```

## 🔍 디버깅 도구

### React DevTools

브라우저 확장 프로그램 설치:
- Chrome: https://chrome.google.com/webstore
- Firefox: https://addons.mozilla.org

### Supabase 로그 확인

```bash
# Supabase Dashboard → Logs

# 또는 로컬에서 SQL 실행
# SQL Editor에서 쿼리 테스트
```

### Next.js 디버깅

```json
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js: debug server-side",
      "type": "node-terminal",
      "request": "launch",
      "command": "pnpm dev"
    },
    {
      "name": "Next.js: debug client-side",
      "type": "chrome",
      "request": "launch",
      "url": "http://localhost:3000"
    }
  ]
}
```

## 🚨 일반적인 문제 해결

### Port 3000이 이미 사용 중

```bash
# 다른 포트로 실행
pnpm dev -- -p 3001

# 또는 사용 중인 프로세스 종료 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9
```

### Supabase 연결 오류

```bash
# .env.local 파일 확인
# NEXT_PUBLIC_ 접두사 확인
# URL 끝에 / 없는지 확인

# 브라우저 콘솔에서 확인
console.log(process.env.NEXT_PUBLIC_SUPABASE_URL)
```

### 이미지 업로드 실패

```bash
# Supabase Storage 정책 확인
# Dashboard → Storage → Policies

# RLS 정책이 올바른지 확인
# SQL Editor에서 테스트:
SELECT * FROM storage.objects WHERE bucket_id = 'purchase-documents';
```

## 📊 성능 모니터링

### Lighthouse 실행

```bash
# Chrome DevTools → Lighthouse 탭
# 또는 CLI:
npx lighthouse http://localhost:3000 --view
```

### Vercel Analytics

Vercel 배포 시 자동으로 활성화:
- Dashboard → Analytics
- 페이지 로딩 속도
- Core Web Vitals

## 🔐 보안 체크리스트

- [ ] `.env.local` 파일이 `.gitignore`에 포함되어 있는지 확인
- [ ] Supabase RLS 정책이 올바르게 설정되었는지 확인
- [ ] API Keys가 코드에 하드코딩되어 있지 않은지 확인
- [ ] Storage 정책이 적절히 제한되어 있는지 확인

## 📚 참고 자료

- [Next.js 문서](https://nextjs.org/docs)
- [Supabase 문서](https://supabase.com/docs)
- [Vercel 문서](https://vercel.com/docs)
- [React DevTools](https://react.dev/learn/react-developer-tools)
