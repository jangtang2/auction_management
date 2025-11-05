"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Calendar, User, Package, Filter } from "lucide-react"

interface PurchaseRecord {
  id: string
  date: string
  buyer: string
  location: string
  seaweedTypes: string[]
  quantity: number
  totalAmount: number
  grade: string
}

interface PurchaseRecordsListProps {
  onAddNew: () => void
}

// 샘플 데이터 생성 함수
const generateSampleData = (count: number): PurchaseRecord[] => {
  const buyers = ["홍길동", "김철수", "이영희", "박민수", "최지훈"]
  const locations = ["서천 백사", "서천 은파", "강진 풍수"]
  const types = [["재래"], ["파래"], ["곱창"], ["돌김"], ["재래", "파래"], ["곱창", "돌김"]]
  const grades = ["상", "중", "하"]

  return Array.from({ length: count }, (_, i) => ({
    id: String(i + 1),
    date: new Date(2025, 10, 5 - i).toISOString().split('T')[0],
    buyer: buyers[i % buyers.length],
    location: locations[i % locations.length],
    seaweedTypes: types[i % types.length],
    quantity: 50 + (i * 10),
    totalAmount: (50 + i * 10) * 50000,
    grade: grades[i % grades.length],
  }))
}

export function PurchaseRecordsList({ onAddNew }: PurchaseRecordsListProps) {
  const [allRecords] = useState<PurchaseRecord[]>(generateSampleData(50))
  const [displayedRecords, setDisplayedRecords] = useState<PurchaseRecord[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [selectedBuyer, setSelectedBuyer] = useState("all")
  const [showFilters, setShowFilters] = useState(false)
  const observerTarget = useRef<HTMLDivElement>(null)

  const ITEMS_PER_PAGE = 10

  // 필터링된 데이터
  const getFilteredRecords = () => {
    return allRecords.filter(record => {
      const dateMatch = (!startDate || record.date >= startDate) &&
                       (!endDate || record.date <= endDate)
      const buyerMatch = selectedBuyer === "all" || record.buyer === selectedBuyer
      return dateMatch && buyerMatch
    })
  }

  // 페이지 로드
  const loadMore = () => {
    const filtered = getFilteredRecords()
    const start = 0
    const end = page * ITEMS_PER_PAGE
    const newRecords = filtered.slice(start, end)

    setDisplayedRecords(newRecords)
    setHasMore(end < filtered.length)
  }

  // 필터 변경 시 리셋
  useEffect(() => {
    setPage(1)
    loadMore()
  }, [startDate, endDate, selectedBuyer])

  // 페이지 변경 시 로드
  useEffect(() => {
    loadMore()
  }, [page])

  // 무한 스크롤
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore) {
          setPage(prev => prev + 1)
        }
      },
      { threshold: 1.0 }
    )

    if (observerTarget.current) {
      observer.observe(observerTarget.current)
    }

    return () => observer.disconnect()
  }, [hasMore])

  const uniqueBuyers = Array.from(new Set(allRecords.map(r => r.buyer)))
  const filteredRecords = getFilteredRecords()

  const handleResetFilters = () => {
    setStartDate("")
    setEndDate("")
    setSelectedBuyer("all")
  }

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">구매 내역</h2>
          <p className="text-sm text-muted-foreground mt-1">
            총 {filteredRecords.length}건의 구매 기록
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setShowFilters(!showFilters)}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Filter className="h-4 w-4" />
            필터
          </Button>
          <Button
            onClick={onAddNew}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            신규 기록 추가
          </Button>
        </div>
      </div>

      {/* 필터 */}
      {showFilters && (
        <Card>
          <CardContent className="pt-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="start-date" className="text-sm font-medium">
                  시작 날짜
                </Label>
                <Input
                  id="start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-background"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end-date" className="text-sm font-medium">
                  종료 날짜
                </Label>
                <Input
                  id="end-date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-background"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="buyer-filter" className="text-sm font-medium">
                  구매자
                </Label>
                <Select value={selectedBuyer} onValueChange={setSelectedBuyer}>
                  <SelectTrigger id="buyer-filter">
                    <SelectValue placeholder="전체" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">전체</SelectItem>
                    {uniqueBuyers.map((buyer) => (
                      <SelectItem key={buyer} value={buyer}>
                        {buyer}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <Button
                onClick={handleResetFilters}
                variant="outline"
                size="sm"
              >
                초기화
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 리스트 */}
      <div className="space-y-3">
        {displayedRecords.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Package className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground text-sm">
                {filteredRecords.length === 0 ? "검색 결과가 없습니다" : "아직 구매 내역이 없습니다"}
              </p>
              <Button
                onClick={onAddNew}
                variant="outline"
                className="mt-4"
              >
                첫 기록 추가하기
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {displayedRecords.map((record: PurchaseRecord) => (
              <Card
                key={record.id}
                className="hover:shadow-md transition-shadow cursor-pointer"
              >
                <CardContent className="py-2">
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 min-w-[120px]">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium text-foreground">{record.date}</span>
                    </div>
                    <div className="flex items-center gap-2 min-w-[100px]">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-foreground">{record.buyer}</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      수량: <span className="font-semibold text-foreground">{record.quantity}망</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* 무한 스크롤 트리거 */}
            {hasMore && (
              <div ref={observerTarget} className="py-4 text-center">
                <span className="text-sm text-muted-foreground">로딩 중...</span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
