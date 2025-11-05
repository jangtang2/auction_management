"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { getAllUsers, updateUserRole, deleteUser, createUser, type User } from "@/lib/api/users"
import { ROLE_LABELS, type UserRole } from "@/lib/types/roles"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, UserPlus, Trash2, Shield, User as UserIcon } from "lucide-react"
import { toast } from "sonner"

export default function UsersManagementPage() {
  const { profile, loading: authLoading, isPolicyAdmin, isSuperAdmin } = useAuth()
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)

  // 새 사용자 생성 폼 상태
  const [newUser, setNewUser] = useState({
    username: "",
    password: "",
    name: "",
    role: "user" as UserRole,
  })

  useEffect(() => {
    // 권한 확인: policy_admin 또는 super_admin만 접근 가능
    if (!authLoading && !isPolicyAdmin && !isSuperAdmin) {
      router.push("/")
      return
    }

    if (!authLoading) {
      loadUsers()
    }
  }, [authLoading, isPolicyAdmin, isSuperAdmin, router])

  const loadUsers = async () => {
    setLoading(true)
    const { data, error } = await getAllUsers()

    if (error) {
      toast.error("사용자 목록을 불러오는데 실패했습니다.")
    } else if (data) {
      setUsers(data)
    }

    setLoading(false)
  }

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    const { success } = await updateUserRole(userId, newRole)

    if (success) {
      toast.success("사용자 권한이 변경되었습니다.")
      loadUsers()
    } else {
      toast.error("권한 변경에 실패했습니다.")
    }
  }

  const handleDeleteUser = async (userId: string, userName: string) => {
    if (!confirm(`정말로 ${userName} 사용자를 삭제하시겠습니까?`)) {
      return
    }

    const { success } = await deleteUser(userId)

    if (success) {
      toast.success("사용자가 삭제되었습니다.")
      loadUsers()
    } else {
      toast.error("사용자 삭제에 실패했습니다.")
    }
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!newUser.username || !newUser.password || !newUser.name) {
      toast.error("모든 필드를 입력해주세요.")
      return
    }

    const { success, error } = await createUser(
      newUser.username,
      newUser.password,
      newUser.name,
      newUser.role
    )

    if (success) {
      toast.success("새 사용자가 생성되었습니다.")
      setIsCreateDialogOpen(false)
      setNewUser({ username: "", password: "", name: "", role: "user" })
      loadUsers()
    } else {
      toast.error(error?.message || "사용자 생성에 실패했습니다.")
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">로딩 중...</div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-background py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              onClick={() => router.push("/")}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              돌아가기
            </Button>
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">사용자 관리</h1>
              <p className="text-muted-foreground mt-1">사용자 계정과 권한을 관리합니다</p>
            </div>
          </div>

          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <UserPlus className="h-4 w-4" />
                새 사용자 추가
              </Button>
            </DialogTrigger>
            <DialogContent>
              <form onSubmit={handleCreateUser}>
                <DialogHeader>
                  <DialogTitle>새 사용자 생성</DialogTitle>
                  <DialogDescription>
                    새로운 사용자 계정을 생성합니다.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="username">사용자 ID</Label>
                    <Input
                      id="username"
                      placeholder="hong"
                      value={newUser.username}
                      onChange={(e) =>
                        setNewUser({ ...newUser, username: e.target.value })
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="name">이름</Label>
                    <Input
                      id="name"
                      placeholder="홍길동"
                      value={newUser.name}
                      onChange={(e) =>
                        setNewUser({ ...newUser, name: e.target.value })
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="password">비밀번호</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={newUser.password}
                      onChange={(e) =>
                        setNewUser({ ...newUser, password: e.target.value })
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="role">권한</Label>
                    <Select
                      value={newUser.role}
                      onValueChange={(value) =>
                        setNewUser({ ...newUser, role: value as UserRole })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="user">일반 사용자</SelectItem>
                        <SelectItem value="policy_admin">정책 관리자</SelectItem>
                        <SelectItem value="super_admin">전체 관리자</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">생성</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>전체 사용자 목록</CardTitle>
            <CardDescription>
              총 {users.length}명의 사용자가 등록되어 있습니다.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <UserIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="font-medium">{user.name}</div>
                      <div className="text-sm text-muted-foreground">
                        ID: {user.user_id}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-muted-foreground" />
                      <Select
                        value={user.role}
                        onValueChange={(value) =>
                          handleRoleChange(user.id, value as UserRole)
                        }
                        disabled={user.id === profile?.id} // 자기 자신은 권한 변경 불가
                      >
                        <SelectTrigger className="w-[150px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="user">일반 사용자</SelectItem>
                          <SelectItem value="policy_admin">정책 관리자</SelectItem>
                          <SelectItem value="super_admin">전체 관리자</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteUser(user.id, user.name)}
                      disabled={user.id === profile?.id} // 자기 자신은 삭제 불가
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
