import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface Database {
  public: {
    Tables: {
      admin_settings: {
        Row: {
          id: string
          user_id: string
          full_name: string
          company_name: string
          department: string
          email: string
          phone: string | null
          base_address: string
          base_city: string
          base_zip_code: string
          transport_rate_per_km: number
          language_preference: string
          bank_name: string | null
          iban: string | null
          payment_details: any
          is_onboarded: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          full_name: string
          company_name?: string
          department?: string
          email: string
          phone?: string | null
          base_address: string
          base_city: string
          base_zip_code: string
          transport_rate_per_km?: number
          language_preference?: string
          bank_name?: string | null
          iban?: string | null
          payment_details?: any
          is_onboarded?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          full_name?: string
          company_name?: string
          department?: string
          email?: string
          phone?: string | null
          base_address?: string
          base_city?: string
          base_zip_code?: string
          transport_rate_per_km?: number
          language_preference?: string
          bank_name?: string | null
          iban?: string | null
          payment_details?: any
          is_onboarded?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      projects: {
        Row: {
          id: string
          project_number: string
          name: string
          client_name: string
          client_email: string
          client_company: string | null
          street_address: string
          zip_code: string
          city: string
          building_type: 'new' | 'old' | 'renovation'
          hotel_room: string | null
          status: 'draft' | 'active' | 'completed'
          budget: number | null
          admin_id: string
          client_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_number: string
          name: string
          client_name: string
          client_email: string
          client_company?: string | null
          street_address: string
          zip_code: string
          city: string
          building_type?: 'new' | 'old' | 'renovation'
          hotel_room?: string | null
          status?: 'draft' | 'active' | 'completed'
          budget?: number | null
          admin_id: string
          client_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          project_number?: string
          name?: string
          client_name?: string
          client_email?: string
          client_company?: string | null
          street_address?: string
          zip_code?: string
          city?: string
          building_type?: 'new' | 'old' | 'renovation'
          hotel_room?: string | null
          status?: 'draft' | 'active' | 'completed'
          budget?: number | null
          admin_id?: string
          client_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      reports: {
        Row: {
          id: string
          project_id: string
          report_number: string
          title: string
          inspection_date: string
          status: 'draft' | 'finalized' | 'sent'
          total_sections: number
          total_photos: number
          admin_notes: string | null
          created_at: string
          updated_at: string
          finalized_at: string | null
          sent_at: string | null
        }
        Insert: {
          id?: string
          project_id: string
          report_number: string
          title: string
          inspection_date?: string
          status?: 'draft' | 'finalized' | 'sent'
          total_sections?: number
          total_photos?: number
          admin_notes?: string | null
          created_at?: string
          updated_at?: string
          finalized_at?: string | null
          sent_at?: string | null
        }
        Update: {
          id?: string
          project_id?: string
          report_number?: string
          title?: string
          inspection_date?: string
          status?: 'draft' | 'finalized' | 'sent'
          total_sections?: number
          total_photos?: number
          admin_notes?: string | null
          created_at?: string
          updated_at?: string
          finalized_at?: string | null
          sent_at?: string | null
        }
      }
      report_sections: {
        Row: {
          id: string
          report_id: string
          section_order: number
          wohnung: string | null
          haus: string | null
          fotoreihe: string | null
          datum: string
          feststellungen: string | null
          bewertung: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          report_id: string
          section_order?: number
          wohnung?: string | null
          haus?: string | null
          fotoreihe?: string | null
          datum?: string
          feststellungen?: string | null
          bewertung?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          report_id?: string
          section_order?: number
          wohnung?: string | null
          haus?: string | null
          fotoreihe?: string | null
          datum?: string
          feststellungen?: string | null
          bewertung?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      annotated_photos: {
        Row: {
          id: string
          section_id: string
          original_url: string
          annotated_url: string | null
          thumbnail_url: string | null
          annotations: any
          caption: string | null
          file_size: number | null
          mime_type: string | null
          created_at: string
        }
        Insert: {
          id?: string
          section_id: string
          original_url: string
          annotated_url?: string | null
          thumbnail_url?: string | null
          annotations?: any
          caption?: string | null
          file_size?: number | null
          mime_type?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          section_id?: string
          original_url?: string
          annotated_url?: string | null
          thumbnail_url?: string | null
          annotations?: any
          caption?: string | null
          file_size?: number | null
          mime_type?: string | null
          created_at?: string
        }
      }
      transport_claims: {
        Row: {
          id: string
          project_id: string
          start_address: string
          end_address: string
          distance_km: number
          rate_per_km: number
          total_cost: number
          check_in_time: string | null
          check_out_time: string | null
          total_minutes: number | null
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          start_address: string
          end_address: string
          distance_km: number
          rate_per_km: number
          total_cost: number
          check_in_time?: string | null
          check_out_time?: string | null
          total_minutes?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          start_address?: string
          end_address?: string
          distance_km?: number
          rate_per_km?: number
          total_cost?: number
          check_in_time?: string | null
          check_out_time?: string | null
          total_minutes?: number | null
          created_at?: string
        }
      }
      client_comments: {
        Row: {
          id: string
          report_id: string
          section_id: string | null
          client_id: string
          comment: string
          created_at: string
        }
        Insert: {
          id?: string
          report_id: string
          section_id?: string | null
          client_id: string
          comment: string
          created_at?: string
        }
        Update: {
          id?: string
          report_id?: string
          section_id?: string | null
          client_id?: string
          comment?: string
          created_at?: string
        }
      }
      user_profiles: {
        Row: {
          id: string
          role: 'admin' | 'client'
          full_name: string
          company: string | null
          avatar_url: string | null
          language_preference: string
          is_active: boolean
          invited_by: string | null
          invited_at: string | null
          last_login: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          role?: 'admin' | 'client'
          full_name: string
          company?: string | null
          avatar_url?: string | null
          language_preference?: string
          is_active?: boolean
          invited_by?: string | null
          invited_at?: string | null
          last_login?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          role?: 'admin' | 'client'
          full_name?: string
          company?: string | null
          avatar_url?: string | null
          language_preference?: string
          is_active?: boolean
          invited_by?: string | null
          invited_at?: string | null
          last_login?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}