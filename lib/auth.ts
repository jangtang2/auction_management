// 간단한 클라이언트 사이드 인증 유틸리티

export interface User {
  username: string
  loginTime: string
}

const AUTH_KEY = "auction_user"

export const authUtils = {
  // 로그인
  login: (username: string): void => {
    const user: User = {
      username,
      loginTime: new Date().toISOString(),
    }
    localStorage.setItem(AUTH_KEY, JSON.stringify(user))
  },

  // 로그아웃
  logout: (): void => {
    localStorage.removeItem(AUTH_KEY)
  },

  // 현재 사용자 가져오기
  getCurrentUser: (): User | null => {
    if (typeof window === "undefined") return null

    const userData = localStorage.getItem(AUTH_KEY)
    if (!userData) return null

    try {
      return JSON.parse(userData) as User
    } catch {
      return null
    }
  },

  // 인증 상태 확인
  isAuthenticated: (): boolean => {
    return authUtils.getCurrentUser() !== null
  },
}
