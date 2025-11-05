// 사용자 역할 타입 정의
export type UserRole = 'user' | 'policy_admin' | 'super_admin'

export interface UserProfile {
  id: string
  email: string
  full_name: string | null
  role: UserRole
  created_at: string
  updated_at: string
}

// 역할별 권한 매핑
export const ROLE_PERMISSIONS = {
  user: {
    canCreateRecord: true,
    canViewOwnRecords: true,
    canEditOwnRecords: true,
    canDeleteOwnRecords: true,
    canViewAllRecords: false,
    canEditAllRecords: false,
    canDeleteAllRecords: false,
    canAccessAdminPanel: false,
    canAccessDashboard: false,
    canManageUsers: false,
  },
  policy_admin: {
    canCreateRecord: true,
    canViewOwnRecords: true,
    canEditOwnRecords: true,
    canDeleteOwnRecords: true,
    canViewAllRecords: true,
    canEditAllRecords: true,
    canDeleteAllRecords: true,
    canAccessAdminPanel: true,
    canAccessDashboard: false,
    canManageUsers: false,
  },
  super_admin: {
    canCreateRecord: true,
    canViewOwnRecords: true,
    canEditOwnRecords: true,
    canDeleteOwnRecords: true,
    canViewAllRecords: true,
    canEditAllRecords: true,
    canDeleteAllRecords: true,
    canAccessAdminPanel: true,
    canAccessDashboard: true,
    canManageUsers: true,
  },
} as const

// 역할 확인 헬퍼 함수
export function hasPermission(role: UserRole, permission: keyof typeof ROLE_PERMISSIONS.user): boolean {
  return ROLE_PERMISSIONS[role][permission]
}

export function isAdmin(role: UserRole): boolean {
  return role === 'policy_admin' || role === 'super_admin'
}

export function isSuperAdmin(role: UserRole): boolean {
  return role === 'super_admin'
}

// 역할 레이블
export const ROLE_LABELS: Record<UserRole, string> = {
  user: '일반 사용자',
  policy_admin: '정책 관리자',
  super_admin: '전체 관리자',
}

// 역할 배지 색상
export const ROLE_BADGE_COLORS: Record<UserRole, string> = {
  user: 'bg-gray-100 text-gray-800',
  policy_admin: 'bg-blue-100 text-blue-800',
  super_admin: 'bg-purple-100 text-purple-800',
}
