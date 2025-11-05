// Supabase Storage - 이미지 업로드/다운로드 함수
import { createClient } from '@/lib/supabase/client'

// Storage 버킷 상수
export const STORAGE_BUCKETS = {
  EVIDENCE: 'purchase-documents',      // 증빙문서
  DASHBOARD: 'dashboard-photos',       // 현장 대시보드 사진
} as const

export type ImageType = 'evidence' | 'dashboard'

/**
 * 이미지 파일 업로드
 */
export async function uploadDocumentImage(
  purchaseRecordId: string,
  file: File,
  imageType: ImageType = 'evidence'
): Promise<{
  data: { filePath: string; fileName: string; fileSize: number; contentType: string } | null
  error: Error | null
}> {
  const supabase = createClient()

  try {
    // 버킷 선택
    const bucket = imageType === 'evidence' ? STORAGE_BUCKETS.EVIDENCE : STORAGE_BUCKETS.DASHBOARD

    // 파일명 생성 (타임스탬프 + 원본 파일명)
    const timestamp = Date.now()
    const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const fileName = `${timestamp}_${sanitizedFileName}`
    const filePath = `${purchaseRecordId}/${fileName}`

    // Storage에 업로드
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      })

    if (uploadError) throw uploadError

    // 데이터베이스에 이미지 정보 저장
    const { error: dbError } = await supabase
      .from('document_images')
      .insert({
        purchase_record_id: purchaseRecordId,
        file_name: file.name,
        file_path: filePath,
        file_size: file.size,
        content_type: file.type,
        image_type: imageType,
      })

    if (dbError) throw dbError

    return {
      data: {
        filePath,
        fileName: file.name,
        fileSize: file.size,
        contentType: file.type,
      },
      error: null,
    }
  } catch (error) {
    console.error('Error uploading document image:', error)
    return { data: null, error: error as Error }
  }
}

/**
 * 여러 이미지 파일 업로드
 */
export async function uploadMultipleImages(
  purchaseRecordId: string,
  files: File[],
  imageType: ImageType = 'evidence'
): Promise<{
  data: Array<{ filePath: string; fileName: string }> | null
  error: Error | null
}> {
  try {
    const uploadPromises = files.map(file => uploadDocumentImage(purchaseRecordId, file, imageType))
    const results = await Promise.all(uploadPromises)

    // 에러 체크
    const errors = results.filter(r => r.error)
    if (errors.length > 0) {
      throw new Error(`${errors.length}개의 파일 업로드 실패`)
    }

    const successfulUploads = results
      .filter(r => r.data)
      .map(r => ({
        filePath: r.data!.filePath,
        fileName: r.data!.fileName,
      }))

    return { data: successfulUploads, error: null }
  } catch (error) {
    console.error('Error uploading multiple images:', error)
    return { data: null, error: error as Error }
  }
}

/**
 * 이미지 URL 가져오기 (공개 URL)
 */
export function getPublicImageUrl(filePath: string, imageType: ImageType = 'evidence'): string {
  const supabase = createClient()
  const bucket = imageType === 'evidence' ? STORAGE_BUCKETS.EVIDENCE : STORAGE_BUCKETS.DASHBOARD

  const { data } = supabase.storage.from(bucket).getPublicUrl(filePath)

  return data.publicUrl
}

/**
 * 이미지 삭제
 */
export async function deleteDocumentImage(
  imageId: string,
  filePath: string,
  imageType: ImageType = 'evidence'
): Promise<{ error: Error | null }> {
  const supabase = createClient()

  try {
    const bucket = imageType === 'evidence' ? STORAGE_BUCKETS.EVIDENCE : STORAGE_BUCKETS.DASHBOARD

    // Storage에서 파일 삭제
    const { error: storageError } = await supabase.storage
      .from(bucket)
      .remove([filePath])

    if (storageError) throw storageError

    // 데이터베이스에서 이미지 정보 삭제
    const { error: dbError } = await supabase
      .from('document_images')
      .delete()
      .eq('id', imageId)

    if (dbError) throw dbError

    return { error: null }
  } catch (error) {
    console.error('Error deleting document image:', error)
    return { error: error as Error }
  }
}

/**
 * 구매 내역의 모든 이미지 삭제
 */
export async function deleteAllImagesForRecord(
  purchaseRecordId: string
): Promise<{ error: Error | null }> {
  const supabase = createClient()

  try {
    // 데이터베이스에서 이미지 목록 조회
    const { data: images, error: fetchError } = await supabase
      .from('document_images')
      .select('file_path, image_type')
      .eq('purchase_record_id', purchaseRecordId)

    if (fetchError) throw fetchError

    if (!images || images.length === 0) {
      return { error: null }
    }

    // 이미지 타입별로 그룹화
    const evidenceFiles = images.filter((img: any) => img.image_type === 'evidence').map((img: any) => img.file_path)
    const dashboardFiles = images.filter((img: any) => img.image_type === 'dashboard').map((img: any) => img.file_path)

    // Storage에서 증빙문서 파일들 삭제
    if (evidenceFiles.length > 0) {
      const { error: storageError } = await supabase.storage
        .from(STORAGE_BUCKETS.EVIDENCE)
        .remove(evidenceFiles)
      if (storageError) throw storageError
    }

    // Storage에서 대시보드 사진들 삭제
    if (dashboardFiles.length > 0) {
      const { error: storageError } = await supabase.storage
        .from(STORAGE_BUCKETS.DASHBOARD)
        .remove(dashboardFiles)
      if (storageError) throw storageError
    }

    // 데이터베이스에서 이미지 정보 삭제
    const { error: dbError } = await supabase
      .from('document_images')
      .delete()
      .eq('purchase_record_id', purchaseRecordId)

    if (dbError) throw dbError

    return { error: null }
  } catch (error) {
    console.error('Error deleting all images for record:', error)
    return { error: error as Error }
  }
}

/**
 * 이미지 다운로드 (Blob으로 반환)
 */
export async function downloadImage(
  filePath: string,
  imageType: ImageType = 'evidence'
): Promise<{
  data: Blob | null
  error: Error | null
}> {
  const supabase = createClient()

  try {
    const bucket = imageType === 'evidence' ? STORAGE_BUCKETS.EVIDENCE : STORAGE_BUCKETS.DASHBOARD
    const { data, error } = await supabase.storage.from(bucket).download(filePath)

    if (error) throw error

    return { data, error: null }
  } catch (error) {
    console.error('Error downloading image:', error)
    return { data: null, error: error as Error }
  }
}

/**
 * 특정 타입의 이미지만 조회
 */
export async function getImagesByType(
  purchaseRecordId: string,
  imageType: ImageType
) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('document_images')
    .select('*')
    .eq('purchase_record_id', purchaseRecordId)
    .eq('image_type', imageType)
    .order('uploaded_at', { ascending: true })

  if (error) {
    console.error('Error fetching images by type:', error)
    return { data: null, error }
  }

  return { data, error: null }
}
