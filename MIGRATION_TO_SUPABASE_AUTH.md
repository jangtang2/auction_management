# 커스텀 인증 → Supabase Auth 마이그레이션 가이드

## 마이그레이션 전략

현재 커스텀 `users` 테이블을 Supabase Auth로 전환합니다.

### 현재 구조
```sql
users
  ├─ id: UUID
  ├─ user_id: 'hong', 'kim', 'lee' (로그인 ID)
  ├─ password: '1234' (평문)
  └─ name: '홍길동', '김철수', '이영희'
```

### 목표 구조
```sql
auth.users (Supabase 관리)
  ├─ id: UUID
  ├─ email: 'hong@auction.local' (가상 이메일)
  └─ encrypted_password: (자동 암호화)

user_profiles (커스텀)
  ├─ id: UUID -> auth.users.id
  ├─ user_id: 'hong' (실제 로그인 ID)
  ├─ name: '홍길동'
  └─ role: 'super_admin'
```

---

## Step 1: Supabase Auth 설정

### 1-1. Dashboard 설정
```
Supabase Dashboard → Authentication → Settings

1. Disable email confirmations:
   - Enable email confirmations: OFF

2. Site URL 설정:
   - Site URL: http://localhost:3000 (개발)
   - Site URL: https://your-domain.com (프로덕션)
```

### 1-2. 이메일 인증 비활성화 SQL
```sql
-- 이메일 인증 없이 바로 로그인 가능하도록 설정
UPDATE auth.users SET email_confirmed_at = NOW() WHERE email_confirmed_at IS NULL;
```

---

## Step 2: 마이그레이션 스크립트 실행

```sql
-- ============================================
-- 마이그레이션: 커스텀 users → Supabase Auth
-- ============================================

-- 1. user_profiles 테이블 생성
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  user_id TEXT UNIQUE NOT NULL,  -- 기존 로그인 ID ('hong', 'kim', 'lee')
  name TEXT NOT NULL,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'policy_admin', 'super_admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- 인덱스
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON user_profiles(role);

-- RLS 활성화
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- 정책: 사용자는 자신의 프로필 조회
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = id);

-- 정책: 관리자는 모든 프로필 조회
CREATE POLICY "Admins can view all profiles"
  ON user_profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('policy_admin', 'super_admin')
    )
  );

-- 2. 기존 users 데이터를 Supabase Auth로 마이그레이션하는 함수
CREATE OR REPLACE FUNCTION migrate_users_to_auth()
RETURNS void AS $$
DECLARE
  user_record RECORD;
  auth_user_id UUID;
  virtual_email TEXT;
BEGIN
  FOR user_record IN SELECT * FROM users LOOP
    -- 가상 이메일 생성: 'hong' -> 'hong@auction.local'
    virtual_email := user_record.user_id || '@auction.local';

    -- auth.users에 사용자 생성 (관리자 함수 사용)
    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      created_at,
      updated_at,
      raw_user_meta_data,
      confirmation_token,
      recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      user_record.id,
      'authenticated',
      'authenticated',
      virtual_email,
      crypt(user_record.password, gen_salt('bf')),  -- 비밀번호 해싱
      NOW(),  -- 이메일 인증 완료로 설정
      user_record.created_at,
      NOW(),
      jsonb_build_object('name', user_record.name),
      '',
      ''
    )
    ON CONFLICT (id) DO NOTHING
    RETURNING id INTO auth_user_id;

    -- user_profiles에 프로필 생성
    INSERT INTO user_profiles (id, user_id, name, role, created_at)
    VALUES (
      user_record.id,
      user_record.user_id,
      user_record.name,
      COALESCE(user_record.role, 'user'),
      user_record.created_at
    )
    ON CONFLICT (id) DO NOTHING;

    RAISE NOTICE 'Migrated user: % (%) -> %', user_record.name, user_record.user_id, virtual_email;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- 3. 마이그레이션 실행
-- SELECT migrate_users_to_auth();

-- 4. 확인
-- SELECT
--   au.email,
--   up.user_id,
--   up.name,
--   up.role
-- FROM auth.users au
-- JOIN user_profiles up ON au.id = up.id;
```

---

## Step 3: 프론트엔드 인증 코드 작성

### 3-1. 로그인 함수
```typescript
// lib/auth/login.ts
import { createClient } from '@/lib/supabase/client'

export async function login(username: string, password: string) {
  const supabase = createClient()

  // username을 가상 이메일로 변환
  const email = `${username}@auction.local`

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })

  if (error) {
    return { user: null, error: error.message }
  }

  // user_profiles에서 추가 정보 조회
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', data.user.id)
    .single()

  return { user: data.user, profile, error: null }
}
```

### 3-2. 회원가입 함수
```typescript
// lib/auth/signup.ts
import { createClient } from '@/lib/supabase/client'

export async function signup(
  username: string,
  password: string,
  name: string,
  role: 'user' | 'policy_admin' | 'super_admin' = 'user'
) {
  const supabase = createClient()

  const email = `${username}@auction.local`

  // 1. Supabase Auth에 사용자 생성
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,
        user_id: username
      }
    }
  })

  if (authError) {
    return { user: null, error: authError.message }
  }

  // 2. user_profiles에 프로필 생성 (트리거로 자동 생성될 수도 있음)
  const { error: profileError } = await supabase
    .from('user_profiles')
    .insert({
      id: authData.user!.id,
      user_id: username,
      name,
      role
    })

  if (profileError) {
    return { user: null, error: profileError.message }
  }

  return { user: authData.user, error: null }
}
```

### 3-3. useAuth Hook
```typescript
// hooks/use-auth.ts
'use client'

import { useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { UserProfile } from '@/lib/types/roles'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    // 현재 세션 확인
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setUser(session?.user ?? null)

      if (session?.user) {
        // 프로필 조회
        const { data } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()

        setProfile(data)
      }

      setLoading(false)
    })

    // 인증 상태 변경 리스너
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setUser(session?.user ?? null)

        if (session?.user) {
          const { data } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('id', session.user.id)
            .single()

          setProfile(data)
        } else {
          setProfile(null)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const logout = async () => {
    await supabase.auth.signOut()
  }

  return {
    user,
    profile,
    loading,
    logout,
    role: profile?.role ?? 'user'
  }
}
```

---

## Step 4: 로그인 페이지 구현

```typescript
// app/login/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { login } from '@/lib/auth/login'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { user, profile, error } = await login(username, password)

    if (error) {
      toast.error('로그인 실패', {
        description: error
      })
    } else {
      toast.success('로그인 성공', {
        description: `${profile?.name}님 환영합니다!`
      })
      router.push('/')
      router.refresh()
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-center">
            물김 구매 관리 시스템
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-sm font-medium">사용자 ID</label>
              <Input
                type="text"
                placeholder="hong"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium">비밀번호</label>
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

---

## Step 5: 마이그레이션 실행 체크리스트

- [ ] Supabase Dashboard에서 이메일 인증 비활성화
- [ ] `user_profiles` 테이블 생성 SQL 실행
- [ ] `migrate_users_to_auth()` 함수 실행
- [ ] 마이그레이션 결과 확인 (auth.users, user_profiles)
- [ ] 기존 `users` 테이블 백업
- [ ] 프론트엔드 인증 코드 구현
- [ ] 로그인 테스트 (hong/1234, kim/1234, lee/1234)
- [ ] 기존 `users` 테이블 삭제 (선택사항)

---

## 장점 요약

### Supabase Auth 사용 시
✅ **보안**: 비밀번호 자동 암호화 (bcrypt)
✅ **세션 관리**: JWT 토큰 자동 관리
✅ **확장성**: OAuth (구글, 카카오) 쉽게 추가
✅ **검증됨**: 수천 개 프로젝트에서 사용 중
✅ **기능**: 비밀번호 재설정, 이메일 인증 등 내장

### 가상 이메일 방식
✅ **기존 ID 유지**: 'hong', 'kim' 그대로 사용
✅ **이메일 불필요**: '@auction.local' 가상 도메인
✅ **사용자 경험**: 기존과 동일한 로그인 방식

---

## 다음 단계

마이그레이션이 완료되면 [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)로 돌아가서:
1. 역할별 햄버거 메뉴 구현
2. 관리자 페이지 구현
3. 대시보드 구현
