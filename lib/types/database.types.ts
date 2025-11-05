// Supabase 데이터베이스 타입 정의
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      purchase_records: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          purchase_date: string
          buyer: string
          broker: string | null
          purchase_location: string
          seaweed_types: string[]
          purchase_methods: string[]
          producer: string
          has_documentation: boolean
          quantity: number
          weight_per_net: number | null
          unit_price: number
          total_amount: number
          color_rating: '상' | '중' | '하' | null
          viscosity_rating: '상' | '중' | '하' | null
          holes_rating: '상' | '중' | '하' | null
          quality_notes: string | null
          weather: '맑음' | '흐림' | '비' | '눈' | null
          max_temp: number | null
          transport_start_time: string | null
          transport_end_time: string | null
          notes: string | null
          user_id: string
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          purchase_date: string
          buyer: string
          broker?: string | null
          purchase_location: string
          seaweed_types: string[]
          purchase_methods: string[]
          producer: string
          has_documentation?: boolean
          quantity: number
          weight_per_net?: number | null
          unit_price: number
          total_amount: number
          color_rating?: '상' | '중' | '하' | null
          viscosity_rating?: '상' | '중' | '하' | null
          holes_rating?: '상' | '중' | '하' | null
          quality_notes?: string | null
          weather?: '맑음' | '흐림' | '비' | '눈' | null
          max_temp?: number | null
          transport_start_time?: string | null
          transport_end_time?: string | null
          notes?: string | null
          user_id: string
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          purchase_date?: string
          buyer?: string
          broker?: string | null
          purchase_location?: string
          seaweed_types?: string[]
          purchase_methods?: string[]
          producer?: string
          has_documentation?: boolean
          quantity?: number
          weight_per_net?: number | null
          unit_price?: number
          total_amount?: number
          color_rating?: '상' | '중' | '하' | null
          viscosity_rating?: '상' | '중' | '하' | null
          holes_rating?: '상' | '중' | '하' | null
          quality_notes?: string | null
          weather?: '맑음' | '흐림' | '비' | '눈' | null
          max_temp?: number | null
          transport_start_time?: string | null
          transport_end_time?: string | null
          notes?: string | null
          user_id?: string
        }
      }
      delivery_destinations: {
        Row: {
          id: string
          purchase_record_id: string
          name: string
          quantity: number
          created_at: string
        }
        Insert: {
          id?: string
          purchase_record_id: string
          name: string
          quantity: number
          created_at?: string
        }
        Update: {
          id?: string
          purchase_record_id?: string
          name?: string
          quantity?: number
          created_at?: string
        }
      }
      document_images: {
        Row: {
          id: string
          purchase_record_id: string
          file_name: string
          file_path: string
          file_size: number | null
          content_type: string | null
          uploaded_at: string
        }
        Insert: {
          id?: string
          purchase_record_id: string
          file_name: string
          file_path: string
          file_size?: number | null
          content_type?: string | null
          uploaded_at?: string
        }
        Update: {
          id?: string
          purchase_record_id?: string
          file_name?: string
          file_path?: string
          file_size?: number | null
          content_type?: string | null
          uploaded_at?: string
        }
      }
    }
    Views: {
      purchase_records_with_details: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          purchase_date: string
          buyer: string
          broker: string | null
          purchase_location: string
          seaweed_types: string[]
          purchase_methods: string[]
          producer: string
          has_documentation: boolean
          quantity: number
          weight_per_net: number | null
          unit_price: number
          total_amount: number
          color_rating: '상' | '중' | '하' | null
          viscosity_rating: '상' | '중' | '하' | null
          holes_rating: '상' | '중' | '하' | null
          quality_notes: string | null
          weather: '맑음' | '흐림' | '비' | '눈' | null
          max_temp: number | null
          transport_start_time: string | null
          transport_end_time: string | null
          notes: string | null
          user_id: string
          delivery_destinations: Json
          document_images: Json
        }
      }
    }
    Functions: {
      get_monthly_purchase_stats: {
        Args: { user_uuid: string }
        Returns: {
          month: string
          total_records: number
          total_quantity: number
          total_amount: number
        }[]
      }
      get_producer_stats: {
        Args: { user_uuid: string }
        Returns: {
          producer: string
          total_records: number
          total_quantity: number
          total_amount: number
          avg_unit_price: number
        }[]
      }
    }
  }
}
