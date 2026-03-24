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
      trainers: {
        Row: {
          id: string
          full_name: string
          bio: string | null
          avatar_url: string | null
          specialty: string | null
          whatsapp: string | null
          plan: 'free' | 'pro' | 'elite'
          created_at: string
          onboarding_complete: boolean
        }
        Insert: {
          id: string
          full_name: string
          bio?: string | null
          avatar_url?: string | null
          specialty?: string | null
          whatsapp?: string | null
          plan?: 'free' | 'pro' | 'elite'
          onboarding_complete?: boolean
        }
        Update: {
          full_name?: string
          bio?: string | null
          avatar_url?: string | null
          specialty?: string | null
          whatsapp?: string | null
          plan?: 'free' | 'pro' | 'elite'
          onboarding_complete?: boolean
        }
      }
      students: {
        Row: {
          id: string
          trainer_id: string
          full_name: string
          email: string | null
          phone: string | null
          avatar_url: string | null
          goal: string | null
          access_token: string
          status: 'active' | 'inactive'
          created_at: string
        }
        Insert: {
          trainer_id: string
          full_name: string
          email?: string | null
          phone?: string | null
          goal?: string | null
          status?: 'active' | 'inactive'
        }
        Update: {
          full_name?: string
          email?: string | null
          phone?: string | null
          avatar_url?: string | null
          goal?: string | null
          status?: 'active' | 'inactive'
        }
      }
    }
    Views: Record<string, never>
    Functions: {
      get_trainer_id: {
        Args: Record<string, never>
        Returns: string
      }
    }
    Enums: Record<string, never>
  }
}
