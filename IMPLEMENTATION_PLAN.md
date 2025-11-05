# Supabase 백엔드 구현 단계별 가이드

## 📋 전체 구현 단계 개요

```
Phase 1: 초기 설정 (30분)
   → Phase 2: 데이터베이스 (1시간)
      → Phase 3: 클라이언트 설정 (30분)
         → Phase 4: API 함수 (1시간)
            → Phase 5: 인증 시스템 (1시간)
               → Phase 6: 폼 연동 (2시간)
                  → Phase 7: 목록 페이지 (2시간)
                     → Phase 8: 테스트 & 배포 (1시간)

총 예상 시간: 9시간
```

## Phase 1: 초기 설정 ✅ (완료)

### 체크리스트
- [x] Supabase 프로젝트 생성
- [x] 환경 변수 설정
- [x] 패키지 설치
- [x] 프로젝트 구조 준비

### 생성된 파일
- `.env.local` (환경 변수)
- 패키지 설치 완료

---

## Phase 2: 데이터베이스 설계 ✅ (완료)

### 체크리스트
- [x] SQL 스키마 작성
- [ ] Supabase에 스키마 적용
- [ ] Storage 버킷 생성
- [ ] RLS 정책 확인

### 생성된 파일
- `supabase-schema.sql` ✅

### 다음 단계: Supabase에 스키마 적용

```bash
# Supabase Dashboard → SQL Editor
# supabase-schema.sql 파일 내용 복사하여 실행

# Storage 버킷 생성
# Dashboard → Storage → New Bucket
# Name: purchase-documents
# Public: Yes
```

---

## Phase 3: Supabase 클라이언트 설정 ✅ (완료)

### 체크리스트
- [x] 브라우저용 클라이언트
- [x] 서버용 클라이언트
- [x] Middleware 설정
- [x] TypeScript 타입 정의

### 생성된 파일
- `lib/supabase/client.ts` ✅
- `lib/supabase/server.ts` ✅
- `lib/supabase/middleware.ts` ✅
- `lib/types/database.types.ts` ✅

### 다음 단계: Middleware 적용

```typescript
// middleware.ts 파일 생성 필요
import { updateSession } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

---

## Phase 4: API 함수 작성 ✅ (완료)

### 체크리스트
- [x] CRUD 함수 (구매 내역)
- [x] 검색/필터링 함수
- [x] Storage 함수 (이미지 업로드/다운로드)
- [ ] 통계 함수 (선택사항)

### 생성된 파일
- `lib/api/purchase-records.ts` ✅
- `lib/api/storage.ts` ✅

---

## Phase 5: 인증 시스템 구현 (다음 단계)

### 예상 시간: 1시간

### 구현 내용

#### 5-1. 인증 Hook 생성

```typescript
// hooks/use-auth.ts
import { useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    // 현재 세션 확인
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // 인증 상태 변경 리스너
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  return { user, loading }
}
```

#### 5-2. 로그인 페이지

```typescript
// app/login/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      alert(error.message)
    } else {
      router.push('/')
      router.refresh()
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>로그인</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Input
                type="email"
                placeholder="이메일"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <Input
                type="password"
                placeholder="비밀번호"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? '로그인 중...' : '로그인'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
```

#### 5-3. 회원가입 페이지

```typescript
// app/signup/page.tsx
// 로그인 페이지와 유사하게 작성
// supabase.auth.signUp() 사용
```

### 체크리스트
- [ ] `hooks/use-auth.ts` 생성
- [ ] `app/login/page.tsx` 생성
- [ ] `app/signup/page.tsx` 생성
- [ ] `middleware.ts` 생성 및 적용

---

## Phase 6: 폼 컴포넌트 백엔드 연동 (주요 작업)

### 예상 시간: 2시간

### 구현 내용

#### 6-1. 폼 제출 로직 추가

```typescript
// components/purchase-record-form.tsx 수정
import { useAuth } from '@/hooks/use-auth'
import { createPurchaseRecord } from '@/lib/api/purchase-records'
import { uploadMultipleImages } from '@/lib/api/storage'
import { toast } from 'sonner'

export function PurchaseRecordForm() {
  const { user } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [documentFiles, setDocumentFiles] = useState<File[]>([])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setIsSubmitting(true)

    try {
      // 폼 데이터 수집
      const formData = {
        purchaseDate: (document.getElementById('purchase-date') as HTMLInputElement).value,
        buyer: (document.getElementById('buyer') as HTMLInputElement).value,
        broker: (document.getElementById('broker') as HTMLInputElement).value,
        purchaseLocation: (document.getElementById('purchase-location') as HTMLInputElement).value,
        seaweedTypes,
        purchaseMethods,
        producer: (document.getElementById('producer') as HTMLInputElement).value,
        hasDocumentation,
        quantity: parseInt((document.getElementById('quantity') as HTMLInputElement).value),
        weightPerNet: parseFloat((document.getElementById('weight-per-net') as HTMLInputElement).value),
        unitPrice: parseInt((document.getElementById('unit-price') as HTMLInputElement).value),
        totalAmount: parseInt((document.getElementById('total-amount') as HTMLInputElement).value),
        deliveryDestinations,
        colorRating: selectedColorRating,
        viscosityRating: selectedViscosityRating,
        holesRating: selectedHolesRating,
        qualityNotes: (document.getElementById('quality-notes') as HTMLTextAreaElement).value,
        weather: selectedWeather,
        maxTemp: parseInt((document.getElementById('max-temp') as HTMLInputElement).value),
        transportStartTime,
        transportEndTime,
        notes: (document.getElementById('notes') as HTMLTextAreaElement).value,
      }

      // 구매 내역 저장
      const { data, error } = await createPurchaseRecord(formData, user.id)

      if (error) throw error

      // 이미지 업로드
      if (documentFiles.length > 0 && data) {
        await uploadMultipleImages(data.id, documentFiles)
      }

      toast.success('저장 완료', {
        description: '구매 내역이 저장되었습니다.',
      })

      // 폼 초기화 또는 목록 페이지로 이동
      // router.push('/records')

    } catch (error) {
      console.error('Error:', error)
      toast.error('저장 실패', {
        description: '다시 시도해주세요.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  // ... rest of the component
}
```

#### 6-2. 이미지 업로드 UI 추가

```typescript
// 폼 컴포넌트에 추가
<Card>
  <CardHeader>
    <CardTitle>증빙문서 업로드</CardTitle>
  </CardHeader>
  <CardContent>
    <Input
      type="file"
      multiple
      accept="image/*"
      onChange={(e) => {
        if (e.target.files) {
          setDocumentFiles(Array.from(e.target.files))
        }
      }}
    />
    {documentFiles.length > 0 && (
      <div className="mt-2 text-sm text-muted-foreground">
        {documentFiles.length}개 파일 선택됨
      </div>
    )}
  </CardContent>
</Card>
```

### 체크리스트
- [ ] `components/purchase-record-form.tsx` 수정
- [ ] 폼 제출 로직 구현
- [ ] 이미지 업로드 UI 추가
- [ ] 에러 핸들링 추가
- [ ] 토스트 알림 추가

---

## Phase 7: 구매 내역 목록 페이지 구현

### 예상 시간: 2시간

### 구현 내용

#### 7-1. 목록 페이지 생성

```typescript
// app/records/page.tsx
'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { getPurchaseRecords } from '@/lib/api/purchase-records'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function RecordsPage() {
  const { user } = useAuth()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      loadRecords()
    }
  }, [user])

  const loadRecords = async () => {
    const { data, error } = await getPurchaseRecords(user!.id)
    if (data) setRecords(data)
    setLoading(false)
  }

  if (loading) return <div>로딩 중...</div>

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">구매 내역 목록</h1>
        <Link href="/">
          <Button>새 구매 내역 추가</Button>
        </Link>
      </div>

      <div className="grid gap-4">
        {records.map((record: any) => (
          <Card key={record.id}>
            <CardHeader>
              <CardTitle>
                {record.purchase_date} - {record.buyer}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">생산자</p>
                  <p>{record.producer}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">수량</p>
                  <p>{record.quantity}망</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">총액</p>
                  <p>{record.total_amount.toLocaleString()}원</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
```

### 체크리스트
- [ ] `app/records/page.tsx` 생성
- [ ] 목록 UI 구현
- [ ] 상세보기 기능
- [ ] 수정/삭제 기능
- [ ] 검색/필터 기능

---

## Phase 8: 테스트 및 배포

### 예상 시간: 1시간

### 체크리스트

#### 8-1. 로컬 테스트
- [ ] 회원가입 테스트
- [ ] 로그인 테스트
- [ ] 구매 내역 생성 테스트
- [ ] 이미지 업로드 테스트
- [ ] 목록 조회 테스트
- [ ] 수정/삭제 테스트

#### 8-2. Supabase 설정 확인
- [ ] RLS 정책 활성화 확인
- [ ] Storage 정책 확인
- [ ] 테스트 데이터 정리

#### 8-3. Vercel 배포
```bash
# 환경 변수 설정
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY

# 배포
vercel --prod
```

- [ ] 환경 변수 설정
- [ ] 프로덕션 배포
- [ ] 배포 후 테스트
- [ ] 도메인 연결 (선택)

---

## 🎯 다음 작업 순서

### 지금 바로 해야 할 일:

1. **Supabase 설정 (15분)**
   ```bash
   1. https://supabase.com 접속
   2. New Project 생성
   3. SQL Editor에서 supabase-schema.sql 실행
   4. Storage → New Bucket (purchase-documents)
   ```

2. **환경 변수 설정 (5분)**
   ```bash
   # .env.local 생성
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```

3. **Middleware 생성 (10분)**
   ```bash
   # middleware.ts 파일 생성
   # lib/supabase/middleware.ts 코드 사용
   ```

4. **인증 시스템 구현 (1시간)**
   ```bash
   - hooks/use-auth.ts
   - app/login/page.tsx
   - app/signup/page.tsx
   ```

5. **폼 연동 (2시간)**
   ```bash
   - components/purchase-record-form.tsx 수정
   - 제출 로직 구현
   - 이미지 업로드 추가
   ```

6. **목록 페이지 (2시간)**
   ```bash
   - app/records/page.tsx
   - 목록 UI 구현
   ```

7. **테스트 & 배포 (1시간)**
   ```bash
   - 로컬 테스트
   - Vercel 배포
   ```

---

## 📚 추가 기능 (Phase 9+)

구현 완료 후 추가할 수 있는 기능들:

- [ ] 통계 대시보드
- [ ] CSV/Excel 내보내기
- [ ] 고급 검색/필터
- [ ] 다크모드
- [ ] PWA (오프라인 지원)
- [ ] 알림 시스템
- [ ] 권한 관리 (관리자/사용자)

---

## 🆘 도움이 필요하면

각 Phase별로 구현하다가 막히면:
1. [DEVELOPMENT.md](DEVELOPMENT.md) 참고
2. Supabase 문서: https://supabase.com/docs
3. Next.js 문서: https://nextjs.org/docs

구현할 준비가 되었나요? 어떤 Phase부터 시작하시겠습니까?
