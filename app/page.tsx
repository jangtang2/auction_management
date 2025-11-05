"use client"

import { useState, useEffect } from "react"
import { PurchaseRecordForm } from "@/components/purchase-record-form"
import { LoginForm } from "@/components/login-form"
import { authUtils } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import { LogOut, User } from "lucide-react"

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [currentUser, setCurrentUser] = useState<string>("")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // 클라이언트에서만 실행
    const user = authUtils.getCurrentUser()
    if (user) {
      setIsAuthenticated(true)
      setCurrentUser(user.username)
    }
    setIsLoading(false)
  }, [])

  const handleLogin = (username: string) => {
    authUtils.login(username)
    setCurrentUser(username)
    setIsAuthenticated(true)
  }

  const handleLogout = () => {
    authUtils.logout()
    setCurrentUser("")
    setIsAuthenticated(false)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">로딩 중...</div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <LoginForm onLogin={handleLogin} />
  }

  return (
    <main className="min-h-screen bg-background py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="text-center flex-1">
              <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">물김 구매 내역 관리</h1>
              <p className="mt-2 text-muted-foreground">구매 정보를 정확하게 기록하고 관리하세요</p>
            </div>
            <div className="flex items-center gap-3 ml-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-lg">
                <User className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-900">{currentUser}</span>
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
        </div>
        <PurchaseRecordForm currentUser={currentUser} />
      </div>
    </main>
  )
}
