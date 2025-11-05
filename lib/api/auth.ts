import { supabase } from '@/lib/supabase'

export interface LoginCredentials {
  userId: string
  password: string
}

export interface LoginResponse {
  success: boolean
  user?: {
    id: string
    name: string
    userId: string
  }
  error?: string
}

export const authAPI = {
  // 로그인
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, name, user_id, password')
        .eq('user_id', credentials.userId)
        .single()

      if (error || !data) {
        return {
          success: false,
          error: '사용자를 찾을 수 없습니다',
        }
      }

      // 비밀번호 확인 (개발용 - 실제로는 해싱된 비밀번호와 비교해야 함)
      if (data.password !== credentials.password) {
        return {
          success: false,
          error: '비밀번호가 일치하지 않습니다',
        }
      }

      return {
        success: true,
        user: {
          id: data.id,
          name: data.name,
          userId: data.user_id,
        },
      }
    } catch (error) {
      return {
        success: false,
        error: '로그인 중 오류가 발생했습니다',
      }
    }
  },

  // 사용자 목록 조회 (관리용)
  getUsers: async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, name, user_id, created_at')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching users:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('Error fetching users:', error)
      return []
    }
  },
}
