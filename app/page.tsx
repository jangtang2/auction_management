import { PurchaseRecordForm } from "@/components/purchase-record-form"

export default function Home() {
  return (
    <main className="min-h-screen bg-background py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">물김 구매 내역 관리</h1>
          <p className="mt-2 text-muted-foreground">구매 정보를 정확하게 기록하고 관리하세요</p>
        </div>
        <PurchaseRecordForm />
      </div>
    </main>
  )
}
