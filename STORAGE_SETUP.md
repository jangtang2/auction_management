# Supabase Storage 설정 가이드

## Storage 버킷 구조

이 프로젝트는 2개의 Storage 버킷을 사용합니다:

### 1. purchase-documents (증빙문서)
- 거래 영수증
- 계약서
- 공식 문서 스캔본

### 2. dashboard-photos (현장 대시보드 사진)
- 현장 작업 사진
- 대시보드 스크린샷
- 기타 현장 기록 사진

---

## Supabase에서 버킷 생성하기

### Step 1: purchase-documents 버킷 생성

1. Supabase Dashboard 접속
2. 좌측 메뉴에서 **Storage** 클릭
3. **New bucket** 버튼 클릭
4. 버킷 설정:
   ```
   Name: purchase-documents
   Public bucket: ✅ (체크)
   File size limit: 5MB
   Allowed MIME types: image/*, application/pdf
   ```
5. **Create bucket** 클릭

### Step 2: dashboard-photos 버킷 생성

1. **New bucket** 버튼 다시 클릭
2. 버킷 설정:
   ```
   Name: dashboard-photos
   Public bucket: ✅ (체크)
   File size limit: 10MB (사진이 클 수 있으므로)
   Allowed MIME types: image/*
   ```
3. **Create bucket** 클릭

---

## Storage 정책(Policies) 설정

### 방법 1: SQL Editor에서 일괄 실행 (추천)

Supabase Dashboard → SQL Editor → New query

```sql
-- ============================================
-- purchase-documents 버킷 정책
-- ============================================

-- 인증된 사용자 업로드 허용
CREATE POLICY "Authenticated users can upload evidence documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'purchase-documents');

-- 인증된 사용자 읽기 허용
CREATE POLICY "Authenticated users can read evidence documents"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'purchase-documents');

-- 인증된 사용자 삭제 허용
CREATE POLICY "Users can delete evidence documents"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'purchase-documents');

-- 인증된 사용자 업데이트 허용
CREATE POLICY "Users can update evidence documents"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'purchase-documents');

-- ============================================
-- dashboard-photos 버킷 정책
-- ============================================

-- 인증된 사용자 업로드 허용
CREATE POLICY "Authenticated users can upload dashboard photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'dashboard-photos');

-- 인증된 사용자 읽기 허용
CREATE POLICY "Authenticated users can read dashboard photos"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'dashboard-photos');

-- 인증된 사용자 삭제 허용
CREATE POLICY "Users can delete dashboard photos"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'dashboard-photos');

-- 인증된 사용자 업데이트 허용
CREATE POLICY "Users can update dashboard photos"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'dashboard-photos');
```

### 방법 2: Dashboard에서 수동 설정

각 버킷에서 **Policies** 탭 클릭 후:

#### For INSERT (업로드):
```
Policy name: Authenticated users can upload
Target roles: authenticated
Policy definition:
  bucket_id = 'purchase-documents'  (또는 'dashboard-photos')
```

#### For SELECT (읽기):
```
Policy name: Authenticated users can read
Target roles: authenticated
Policy definition:
  bucket_id = 'purchase-documents'  (또는 'dashboard-photos')
```

#### For DELETE (삭제):
```
Policy name: Users can delete
Target roles: authenticated
Policy definition:
  bucket_id = 'purchase-documents'  (또는 'dashboard-photos')
```

---

## 코드에서 사용하기

### 증빙문서 업로드

```typescript
import { uploadMultipleImages } from '@/lib/api/storage'

// 증빙문서 업로드
const files = [file1, file2, file3]
const { data, error } = await uploadMultipleImages(
  purchaseRecordId,
  files,
  'evidence'  // 증빙문서 타입
)
```

### 현장 대시보드 사진 업로드

```typescript
import { uploadMultipleImages } from '@/lib/api/storage'

// 대시보드 사진 업로드
const photos = [photo1, photo2]
const { data, error } = await uploadMultipleImages(
  purchaseRecordId,
  photos,
  'dashboard'  // 대시보드 타입
)
```

### 이미지 URL 가져오기

```typescript
import { getPublicImageUrl } from '@/lib/api/storage'

// 증빙문서 URL
const evidenceUrl = getPublicImageUrl(filePath, 'evidence')

// 대시보드 사진 URL
const dashboardUrl = getPublicImageUrl(filePath, 'dashboard')
```

### 특정 타입 이미지만 조회

```typescript
import { getImagesByType } from '@/lib/api/storage'

// 증빙문서만 조회
const { data: evidenceDocs } = await getImagesByType(recordId, 'evidence')

// 대시보드 사진만 조회
const { data: dashboardPhotos } = await getImagesByType(recordId, 'dashboard')
```

---

## 폼 컴포넌트 예시

```typescript
// components/purchase-record-form.tsx

const [evidenceFiles, setEvidenceFiles] = useState<File[]>([])
const [dashboardPhotos, setDashboardPhotos] = useState<File[]>([])

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()

  // 구매 내역 생성
  const { data: record } = await createPurchaseRecord(formData, user.id)

  if (record) {
    // 증빙문서 업로드
    if (evidenceFiles.length > 0) {
      await uploadMultipleImages(record.id, evidenceFiles, 'evidence')
    }

    // 대시보드 사진 업로드
    if (dashboardPhotos.length > 0) {
      await uploadMultipleImages(record.id, dashboardPhotos, 'dashboard')
    }
  }
}

return (
  <form onSubmit={handleSubmit}>
    {/* 증빙문서 업로드 */}
    <Card>
      <CardHeader>
        <CardTitle>증빙문서 업로드</CardTitle>
      </CardHeader>
      <CardContent>
        <Input
          type="file"
          multiple
          accept="image/*,application/pdf"
          onChange={(e) => {
            if (e.target.files) {
              setEvidenceFiles(Array.from(e.target.files))
            }
          }}
        />
        <p className="text-sm text-muted-foreground mt-2">
          영수증, 계약서 등 증빙문서를 업로드하세요
        </p>
      </CardContent>
    </Card>

    {/* 현장 사진 업로드 */}
    <Card>
      <CardHeader>
        <CardTitle>현장 대시보드 사진</CardTitle>
      </CardHeader>
      <CardContent>
        <Input
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => {
            if (e.target.files) {
              setDashboardPhotos(Array.from(e.target.files))
            }
          }}
        />
        <p className="text-sm text-muted-foreground mt-2">
          현장 작업 사진, 대시보드 스크린샷을 업로드하세요
        </p>
      </CardContent>
    </Card>
  </form>
)
```

---

## 파일 크기 및 용량 관리

### 권장 파일 크기
- 증빙문서: 최대 5MB
- 대시보드 사진: 최대 10MB

### 용량 계산
Supabase 무료 플랜: 1GB Storage

**예상 사용량:**
- 구매 내역 1건당 증빙문서 3장 (각 2MB) = 6MB
- 구매 내역 1건당 대시보드 사진 5장 (각 3MB) = 15MB
- **총 1건당 약 21MB**

**무료 플랜으로 저장 가능:**
- 1GB ÷ 21MB = 약 47건

### 용량 초과 시 대응
1. **Supabase Pro 업그레이드** ($25/월)
   - 100GB Storage 제공
   - 약 4,760건 저장 가능

2. **이미지 압축**
   ```typescript
   // 클라이언트에서 이미지 압축
   import imageCompression from 'browser-image-compression'

   const compressedFile = await imageCompression(file, {
     maxSizeMB: 1,
     maxWidthOrHeight: 1920
   })
   ```

3. **오래된 파일 정리**
   - 6개월 이상 된 파일 아카이빙
   - S3 Glacier로 이동

---

## 트러블슈팅

### 업로드 실패: "Policy violation"
- Storage 정책이 올바르게 설정되었는지 확인
- 사용자가 인증되었는지 확인
- 버킷 이름 철자 확인

### 이미지가 표시되지 않음
- 버킷이 Public으로 설정되었는지 확인
- 파일 경로가 올바른지 확인
- CORS 설정 확인

### 파일 크기 제한 초과
```typescript
// 업로드 전 파일 크기 체크
if (file.size > 5 * 1024 * 1024) {
  alert('파일 크기는 5MB를 초과할 수 없습니다.')
  return
}
```

---

## 체크리스트

설정 완료 후 확인:

- [ ] `purchase-documents` 버킷 생성됨
- [ ] `dashboard-photos` 버킷 생성됨
- [ ] 두 버킷 모두 Public으로 설정됨
- [ ] Storage 정책 4개씩 총 8개 생성됨 (INSERT, SELECT, UPDATE, DELETE)
- [ ] 테스트 업로드 성공
- [ ] 업로드된 이미지 URL 접근 가능

---

## 다음 단계

Storage 설정이 완료되었다면:

1. [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)로 돌아가기
2. Phase 5: 인증 시스템 구현 시작
3. Phase 6: 폼 컴포넌트에 이미지 업로드 연동
