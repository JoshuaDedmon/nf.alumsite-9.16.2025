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
      users: {
        Row: {
          id: string
          created_at: string
          name: string
          email: string
          city: string
          state: string
          birthday: string
          role: string
          username: string
        }
        Insert: {
          id?: string
          created_at?: string
          name: string
          email: string
          city: string
          state: string
          birthday: string
          role: string
          username: string
        }
        Update: {
          id?: string
          created_at?: string
          name?: string
          email?: string
          city?: string
          state?: string
          birthday?: string
          role?: string
          username?: string
        }
      }
    }
  }
}

export type User = Database['public']['Tables']['users']['Row'];