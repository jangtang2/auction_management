// 구매 내역 관련 API 함수
import { createClient } from '@/lib/supabase/client'
import type { Database } from '@/lib/types/database.types'

type PurchaseRecord = Database['public']['Tables']['purchase_records']['Row']
type PurchaseRecordInsert = Database['public']['Tables']['purchase_records']['Insert']
type PurchaseRecordUpdate = Database['public']['Tables']['purchase_records']['Update']
type DeliveryDestination = Database['public']['Tables']['delivery_destinations']['Insert']

export interface PurchaseRecordFormData {
  // 기본 정보
  purchaseDate: string
  buyer: string
  broker?: string
  purchaseLocation: string
  seaweedTypes: string[]

  // 매입 정보
  purchaseMethods: string[]
  producer: string
  hasDocumentation: boolean

  // 물량/가격 정보
  quantity: number
  weightPerNet?: number
  unitPrice: number
  totalAmount: number
  deliveryDestinations: Array<{ name: string; quantity: number }>

  // 품질평가 정보
  colorRating?: '상' | '중' | '하'
  viscosityRating?: '상' | '중' | '하'
  holesRating?: '상' | '중' | '하'
  qualityNotes?: string

  // 환경 정보
  weather?: '맑음' | '흐림' | '비' | '눈'
  maxTemp?: number
  transportStartTime?: string
  transportEndTime?: string

  // 비고
  notes?: string
}

/**
 * 구매 내역 생성
 */
export async function createPurchaseRecord(
  data: PurchaseRecordFormData,
  userId: string
): Promise<{ data: PurchaseRecord | null; error: Error | null }> {
  const supabase = createClient()

  try {
    // 1. 구매 내역 생성
    const { data: purchaseRecord, error: purchaseError } = await supabase
      .from('purchase_records')
      .insert({
        user_id: userId,
        purchase_date: data.purchaseDate,
        buyer: data.buyer,
        broker: data.broker || null,
        purchase_location: data.purchaseLocation,
        seaweed_types: data.seaweedTypes,
        purchase_methods: data.purchaseMethods,
        producer: data.producer,
        has_documentation: data.hasDocumentation,
        quantity: data.quantity,
        weight_per_net: data.weightPerNet || null,
        unit_price: data.unitPrice,
        total_amount: data.totalAmount,
        color_rating: data.colorRating || null,
        viscosity_rating: data.viscosityRating || null,
        holes_rating: data.holesRating || null,
        quality_notes: data.qualityNotes || null,
        weather: data.weather || null,
        max_temp: data.maxTemp || null,
        transport_start_time: data.transportStartTime || null,
        transport_end_time: data.transportEndTime || null,
        notes: data.notes || null,
      })
      .select()
      .single()

    if (purchaseError) throw purchaseError

    // 2. 납품처 생성
    if (data.deliveryDestinations.length > 0) {
      const destinations = data.deliveryDestinations
        .filter(dest => dest.name && dest.quantity > 0)
        .map(dest => ({
          purchase_record_id: purchaseRecord.id,
          name: dest.name,
          quantity: dest.quantity,
        }))

      if (destinations.length > 0) {
        const { error: destError } = await supabase
          .from('delivery_destinations')
          .insert(destinations)

        if (destError) throw destError
      }
    }

    return { data: purchaseRecord, error: null }
  } catch (error) {
    console.error('Error creating purchase record:', error)
    return { data: null, error: error as Error }
  }
}

/**
 * 구매 내역 목록 조회
 */
export async function getPurchaseRecords(userId: string) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('purchase_records')
    .select(`
      *,
      delivery_destinations (*),
      document_images (*)
    `)
    .eq('user_id', userId)
    .order('purchase_date', { ascending: false })

  if (error) {
    console.error('Error fetching purchase records:', error)
    return { data: null, error }
  }

  return { data, error: null }
}

/**
 * 구매 내역 단건 조회
 */
export async function getPurchaseRecord(id: string) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('purchase_records')
    .select(`
      *,
      delivery_destinations (*),
      document_images (*)
    `)
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching purchase record:', error)
    return { data: null, error }
  }

  return { data, error: null }
}

/**
 * 구매 내역 수정
 */
export async function updatePurchaseRecord(
  id: string,
  data: PurchaseRecordFormData
): Promise<{ data: PurchaseRecord | null; error: Error | null }> {
  const supabase = createClient()

  try {
    // 1. 구매 내역 수정
    const { data: purchaseRecord, error: purchaseError } = await supabase
      .from('purchase_records')
      .update({
        purchase_date: data.purchaseDate,
        buyer: data.buyer,
        broker: data.broker || null,
        purchase_location: data.purchaseLocation,
        seaweed_types: data.seaweedTypes,
        purchase_methods: data.purchaseMethods,
        producer: data.producer,
        has_documentation: data.hasDocumentation,
        quantity: data.quantity,
        weight_per_net: data.weightPerNet || null,
        unit_price: data.unitPrice,
        total_amount: data.totalAmount,
        color_rating: data.colorRating || null,
        viscosity_rating: data.viscosityRating || null,
        holes_rating: data.holesRating || null,
        quality_notes: data.qualityNotes || null,
        weather: data.weather || null,
        max_temp: data.maxTemp || null,
        transport_start_time: data.transportStartTime || null,
        transport_end_time: data.transportEndTime || null,
        notes: data.notes || null,
      })
      .eq('id', id)
      .select()
      .single()

    if (purchaseError) throw purchaseError

    // 2. 기존 납품처 삭제
    const { error: deleteError } = await supabase
      .from('delivery_destinations')
      .delete()
      .eq('purchase_record_id', id)

    if (deleteError) throw deleteError

    // 3. 새 납품처 생성
    if (data.deliveryDestinations.length > 0) {
      const destinations = data.deliveryDestinations
        .filter(dest => dest.name && dest.quantity > 0)
        .map(dest => ({
          purchase_record_id: id,
          name: dest.name,
          quantity: dest.quantity,
        }))

      if (destinations.length > 0) {
        const { error: destError } = await supabase
          .from('delivery_destinations')
          .insert(destinations)

        if (destError) throw destError
      }
    }

    return { data: purchaseRecord, error: null }
  } catch (error) {
    console.error('Error updating purchase record:', error)
    return { data: null, error: error as Error }
  }
}

/**
 * 구매 내역 삭제
 */
export async function deletePurchaseRecord(id: string) {
  const supabase = createClient()

  const { error } = await supabase
    .from('purchase_records')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting purchase record:', error)
    return { error }
  }

  return { error: null }
}

/**
 * 검색 및 필터링
 */
export async function searchPurchaseRecords(
  userId: string,
  options: {
    buyer?: string
    producer?: string
    startDate?: string
    endDate?: string
    seaweedTypes?: string[]
  }
) {
  const supabase = createClient()

  let query = supabase
    .from('purchase_records')
    .select(`
      *,
      delivery_destinations (*),
      document_images (*)
    `)
    .eq('user_id', userId)

  if (options.buyer) {
    query = query.ilike('buyer', `%${options.buyer}%`)
  }

  if (options.producer) {
    query = query.ilike('producer', `%${options.producer}%`)
  }

  if (options.startDate) {
    query = query.gte('purchase_date', options.startDate)
  }

  if (options.endDate) {
    query = query.lte('purchase_date', options.endDate)
  }

  if (options.seaweedTypes && options.seaweedTypes.length > 0) {
    query = query.overlaps('seaweed_types', options.seaweedTypes)
  }

  query = query.order('purchase_date', { ascending: false })

  const { data, error } = await query

  if (error) {
    console.error('Error searching purchase records:', error)
    return { data: null, error }
  }

  return { data, error: null }
}
