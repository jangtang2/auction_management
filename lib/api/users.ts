import { createClient } from '@/lib/supabase/client'
import type { UserRole } from '@/lib/types/roles'

export interface User {
  id: string
  user_id: string
  name: string
  email: string
  full_name: string | null
  role: UserRole
  created_at: string
  updated_at: string
}

/**
 * 모든 사용자 목록 조회
 */
export async function getAllUsers(): Promise<{ data: User[] | null; error: any }> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .order('created_at', { ascending: false })

  return { data, error }
}

/**
 * 사용자 역할 변경
 */
export async function updateUserRole(
  userId: string,
  newRole: UserRole
): Promise<{ success: boolean; error?: any }> {
  const supabase = createClient()

  const { error } = await supabase
    .from('user_profiles')
    .update({ role: newRole, updated_at: new Date().toISOString() })
    .eq('id', userId)

  if (error) {
    return { success: false, error }
  }

  return { success: true }
}

/**
 * 사용자 삭제
 */
export async function deleteUser(userId: string): Promise<{ success: boolean; error?: any }> {
  const supabase = createClient()

  // user_profiles에서 삭제 (auth.users는 RLS로 보호되어 직접 삭제 불가능)
  const { error: profileError } = await supabase
    .from('user_profiles')
    .delete()
    .eq('id', userId)

  if (profileError) {
    return { success: false, error: profileError }
  }

  // Note: auth.users 테이블의 사용자는 Supabase Dashboard에서 직접 삭제해야 합니다
  // 또는 Supabase Admin API를 사용해야 합니다

  return { success: true }
}

/**
 * 새 사용자 생성
 */
export async function createUser(
  username: string,
  password: string,
  name: string,
  role: UserRole = 'user'
): Promise<{ success: boolean; error?: any; data?: any }> {
  const supabase = createClient()
  const email = `${username}@auction.local`

  // 현재 세션 저장
  const { data: { session: currentSession } } = await supabase.auth.getSession()

  // 1. Auth에 사용자 생성
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: undefined,
      data: {
        user_id: username,
        name: name,
      },
    },
  })

  if (authError) {
    console.error('SignUp Error:', authError)
    return { success: false, error: authError }
  }

  console.log('SignUp Success:', authData)

  if (!authData.user) {
    return { success: false, error: { message: 'User creation failed - no user data' } }
  }

  // 2. user_profiles 테이블에 직접 생성 (트리거 비활성화 상태)
  const { error: profileError } = await supabase
    .from('user_profiles')
    .insert({
      id: authData.user.id,
      user_id: username,
      email: email,
      name: name,
      full_name: name,
      role: role,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })

  if (profileError) {
    console.error('Failed to create profile:', profileError)
    return { success: false, error: profileError }
  }

  console.log('Profile created successfully')

  // 3. 새 사용자 세션을 로그아웃하고 원래 관리자 세션 복원
  if (authData.session) {
    await supabase.auth.signOut()
  }

  // 원래 세션 복원
  if (currentSession) {
    await supabase.auth.setSession({
      access_token: currentSession.access_token,
      refresh_token: currentSession.refresh_token,
    })
  }

  return { success: true, data: authData }
}
