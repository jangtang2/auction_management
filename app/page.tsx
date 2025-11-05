"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { PurchaseRecordForm } from "@/components/purchase-record-form"
import { PurchaseRecordsList } from "@/components/purchase-records-list"
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { LogOut, User, ArrowLeft } from "lucide-react"
import { ROLE_LABELS, type UserRole } from "@/lib/types/roles"
import { HamburgerMenu } from "@/components/hamburger-menu"

export default function Home() {
  const { profile, loading, logout, isAuthenticated } = useAuth()
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)

  // 인증 체크 및 리다이렉트
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace('/login')
    }
  }, [loading, isAuthenticated, router])

  // 로그아웃 핸들러
  const handleLogout = async () => {
    await logout()
    router.replace('/login')
  }

  // 로딩 중이거나 프로필이 없는 경우
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">로딩 중...</div>
      </div>
    )
  }

  // 인증되지 않은 경우 (리다이렉트 전까지 아무것도 표시하지 않음)
  if (!isAuthenticated || !profile) {
    return null
  }

  return (
    <>
      <HamburgerMenu role={profile.role as UserRole} />

      <main className="min-h-screen bg-background py-8 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          {/* 헤더 */}
          <div className="mb-8 space-y-4">
            {/* 제목 */}
            <div className="text-center">
              <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                물김 구매 내역 관리
              </h1>
              <p className="mt-2 text-muted-foreground">
                구매 정보를 정확하게 기록하고 관리하세요
              </p>
            </div>

            {/* 사용자 정보 및 로그아웃 */}
            <div className="flex items-center justify-end gap-3">
              <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg">
                <User className="h-4 w-4 text-blue-600" />
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-blue-900">
                    {profile.name}
                  </span>
                  <span className="text-xs text-blue-600">
                    {ROLE_LABELS[profile.role as UserRole]}
                  </span>
                </div>
              </div>
              <Button
                onClick={handleLogout}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <LogOut className="h-4 w-4" />
                로그아웃
              </Button>
            </div>
          </div>

          {/* 메인 콘텐츠 */}
          {showForm ? (
            <div>
              <Button
                onClick={() => setShowForm(false)}
                variant="outline"
                size="sm"
                className="mb-4 flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                목록으로 돌아가기
              </Button>
              <PurchaseRecordForm currentUser={profile.name} />
            </div>
          ) : (
            <PurchaseRecordsList onAddNew={() => setShowForm(true)} />
          )}
        </div>
      </main>
    </>
  )
}
