// 인증 관련 유틸리티 함수
import { createClient } from '@/lib/supabase/client'
import type { UserRole } from '@/lib/types/roles'

export interface LoginResult {
  success: boolean
  user?: any
  profile?: {
    id: string
    user_id: string
    name: string
    email: string
    role: UserRole
  }
  error?: string
}

/**
 * 로그인
 * @param username - 사용자 ID (예: 'hong', 'kim', 'lee')
 * @param password - 비밀번호
 */
export async function login(username: string, password: string): Promise<LoginResult> {
  const supabase = createClient()

  try {
    // username을 가상 이메일로 변환
    const email = `${username}@auction.local`

    // Supabase Auth로 로그인
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (authError) {
      return {
        success: false,
        error: authError.message === 'Invalid login credentials'
          ? '아이디 또는 비밀번호가 올바르지 않습니다.'
          : authError.message
      }
    }

    // user_profiles에서 추가 정보 조회
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', authData.user.id)
      .single()

    if (profileError) {
      return {
        success: false,
        error: '프로필 정보를 불러올 수 없습니다.'
      }
    }

    return {
      success: true,
      user: authData.user,
      profile
    }
  } catch (error) {
    console.error('Login error:', error)
    return {
      success: false,
      error: '로그인 중 오류가 발생했습니다.'
    }
  }
}

/**
 * 로그아웃
 */
export async function logout() {
  const supabase = createClient()
  const { error } = await supabase.auth.signOut()

  if (error) {
    console.error('Logout error:', error)
    return { success: false, error: error.message }
  }

  return { success: true }
}

/**
 * 현재 세션 가져오기
 */
export async function getSession() {
  const supabase = createClient()
  const { data: { session }, error } = await supabase.auth.getSession()

  if (error) {
    console.error('Get session error:', error)
    return { session: null, error }
  }

  return { session, error: null }
}

/**
 * 현재 사용자 프로필 가져오기
 */
export async function getCurrentUserProfile() {
  const supabase = createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { profile: null, error: 'Not authenticated' }
  }

  const { data: profile, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error) {
    console.error('Get profile error:', error)
    return { profile: null, error }
  }

  return { profile, error: null }
}
