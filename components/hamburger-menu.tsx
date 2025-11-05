'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Menu, Settings, BarChart3, Users, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import type { UserRole } from '@/lib/types/roles'

interface HamburgerMenuProps {
  role: UserRole
}

export function HamburgerMenu({ role }: HamburgerMenuProps) {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  // 일반 사용자는 햄버거 메뉴 표시 안함
  if (role === 'user') {
    return null
  }

  const isPolicyAdmin = role === 'policy_admin'
  const isSuperAdmin = role === 'super_admin'

  const handleNavigate = (path: string) => {
    router.push(path)
    setOpen(false)
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="fixed top-4 left-4 z-50 h-12 w-12 rounded-full shadow-lg"
        >
          <Menu className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[300px] sm:w-[400px]">
        <SheetHeader>
          <SheetTitle>관리자 메뉴</SheetTitle>
        </SheetHeader>
        <div className="mt-8 space-y-4">
          {/* 관리자 기능 - 정책관리자와 전체관리자 모두 접근 가능 */}
          {(isPolicyAdmin || isSuperAdmin) && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-muted-foreground px-2">관리자 기능</h3>
              <Button
                variant="ghost"
                className="w-full justify-start gap-3 h-12"
                onClick={() => handleNavigate('/admin/records')}
              >
                <Settings className="h-5 w-5" />
                <div className="flex flex-col items-start">
                  <span className="font-medium">전체 구매 내역 관리</span>
                  <span className="text-xs text-muted-foreground">모든 사용자의 구매 내역 조회/수정</span>
                </div>
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-start gap-3 h-12"
                onClick={() => handleNavigate('/admin/users')}
              >
                <Users className="h-5 w-5" />
                <div className="flex flex-col items-start">
                  <span className="font-medium">사용자 관리</span>
                  <span className="text-xs text-muted-foreground">사용자 권한 및 정보 관리</span>
                </div>
              </Button>
            </div>
          )}

          {/* 대시보드 - 전체관리자만 접근 가능 */}
          {isSuperAdmin && (
            <div className="space-y-2 pt-4 border-t">
              <h3 className="text-sm font-semibold text-muted-foreground px-2">대시보드</h3>
              <Button
                variant="ghost"
                className="w-full justify-start gap-3 h-12"
                onClick={() => handleNavigate('/dashboard')}
              >
                <BarChart3 className="h-5 w-5" />
                <div className="flex flex-col items-start">
                  <span className="font-medium">통계 대시보드</span>
                  <span className="text-xs text-muted-foreground">전체 통계 및 분석 자료</span>
                </div>
              </Button>
            </div>
          )}

          <div className="pt-4 border-t">
            <div className="px-2 space-y-1 text-xs text-muted-foreground">
              <p>• 정책 관리자: 관리자 기능</p>
              <p>• 전체 관리자: 관리자 기능 + 대시보드</p>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
