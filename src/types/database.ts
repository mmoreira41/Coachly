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
          plan: string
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
          plan?: string
          onboarding_complete?: boolean
        }
        Update: {
          full_name?: string
          bio?: string | null
          avatar_url?: string | null
          specialty?: string | null
          whatsapp?: string | null
          plan?: string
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
          status: string
          created_at: string
        }
        Insert: {
          trainer_id: string
          full_name: string
          email?: string | null
          phone?: string | null
          goal?: string | null
          status?: string
        }
        Update: {
          full_name?: string
          email?: string | null
          phone?: string | null
          avatar_url?: string | null
          goal?: string | null
          status?: string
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
