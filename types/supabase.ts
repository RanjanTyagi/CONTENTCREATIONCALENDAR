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
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string
          avatar_url: string | null
          role: 'admin' | 'team_member' | 'client'
          created_at: string
          updated_at: string
          is_active: boolean
        }
        Insert: {
          id: string
          email: string
          full_name: string
          avatar_url?: string | null
          role?: 'admin' | 'team_member' | 'client'
          created_at?: string
          updated_at?: string
          is_active?: boolean
        }
        Update: {
          id?: string
          email?: string
          full_name?: string
          avatar_url?: string | null
          role?: 'admin' | 'team_member' | 'client'
          created_at?: string
          updated_at?: string
          is_active?: boolean
        }
      }
      projects: {
        Row: {
          id: string
          name: string
          description: string | null
          owner_id: string
          created_at: string
          updated_at: string
          is_active: boolean
          settings: Json
          brand_guidelines: Json | null
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          owner_id: string
          created_at?: string
          updated_at?: string
          is_active?: boolean
          settings?: Json
          brand_guidelines?: Json | null
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          owner_id?: string
          created_at?: string
          updated_at?: string
          is_active?: boolean
          settings?: Json
          brand_guidelines?: Json | null
        }
      }
      project_members: {
        Row: {
          id: string
          project_id: string
          user_id: string
          role: 'owner' | 'editor' | 'viewer'
          permissions: string[]
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          user_id: string
          role?: 'owner' | 'editor' | 'viewer'
          permissions?: string[]
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          user_id?: string
          role?: 'owner' | 'editor' | 'viewer'
          permissions?: string[]
          created_at?: string
        }
      }
      content_items: {
        Row: {
          id: string
          project_id: string
          title: string
          content: string
          status: 'draft' | 'review' | 'approved' | 'published' | 'archived'
          platform: string
          scheduled_date: string
          created_by: string
          assigned_to: string | null
          created_at: string
          updated_at: string
          metadata: Json
          ai_generated: boolean
          ai_prompt: string | null
        }
        Insert: {
          id?: string
          project_id: string
          title: string
          content: string
          status?: 'draft' | 'review' | 'approved' | 'published' | 'archived'
          platform: string
          scheduled_date: string
          created_by: string
          assigned_to?: string | null
          created_at?: string
          updated_at?: string
          metadata?: Json
          ai_generated?: boolean
          ai_prompt?: string | null
        }
        Update: {
          id?: string
          project_id?: string
          title?: string
          content?: string
          status?: 'draft' | 'review' | 'approved' | 'published' | 'archived'
          platform?: string
          scheduled_date?: string
          created_by?: string
          assigned_to?: string | null
          created_at?: string
          updated_at?: string
          metadata?: Json
          ai_generated?: boolean
          ai_prompt?: string | null
        }
      }
      knowledge_files: {
        Row: {
          id: string
          project_id: string
          name: string
          file_path: string
          file_type: string
          file_size: number
          uploaded_by: string
          created_at: string
          metadata: Json
        }
        Insert: {
          id?: string
          project_id: string
          name: string
          file_path: string
          file_type: string
          file_size: number
          uploaded_by: string
          created_at?: string
          metadata?: Json
        }
        Update: {
          id?: string
          project_id?: string
          name?: string
          file_path?: string
          file_type?: string
          file_size?: number
          uploaded_by?: string
          created_at?: string
          metadata?: Json
        }
      }
      ai_responses: {
        Row: {
          id: string
          content_item_id: string | null
          project_id: string
          prompt: string
          response: string
          model_used: string
          created_at: string
          metadata: Json
        }
        Insert: {
          id?: string
          content_item_id?: string | null
          project_id: string
          prompt: string
          response: string
          model_used: string
          created_at?: string
          metadata?: Json
        }
        Update: {
          id?: string
          content_item_id?: string | null
          project_id?: string
          prompt?: string
          response?: string
          model_used?: string
          created_at?: string
          metadata?: Json
        }
      }
      integrations: {
        Row: {
          id: string
          project_id: string
          type: 'google_sheets' | 'notion' | 'slack' | 'trello' | 'gmail'
          name: string
          config: Json
          is_active: boolean
          created_at: string
          last_sync: string | null
        }
        Insert: {
          id?: string
          project_id: string
          type: 'google_sheets' | 'notion' | 'slack' | 'trello' | 'gmail'
          name: string
          config: Json
          is_active?: boolean
          created_at?: string
          last_sync?: string | null
        }
        Update: {
          id?: string
          project_id?: string
          type?: 'google_sheets' | 'notion' | 'slack' | 'trello' | 'gmail'
          name?: string
          config?: Json
          is_active?: boolean
          created_at?: string
          last_sync?: string | null
        }
      }
      comments: {
        Row: {
          id: string
          content_item_id: string
          user_id: string
          content: string
          created_at: string
          updated_at: string
          parent_id: string | null
          is_resolved: boolean
        }
        Insert: {
          id?: string
          content_item_id: string
          user_id: string
          content: string
          created_at?: string
          updated_at?: string
          parent_id?: string | null
          is_resolved?: boolean
        }
        Update: {
          id?: string
          content_item_id?: string
          user_id?: string
          content?: string
          created_at?: string
          updated_at?: string
          parent_id?: string | null
          is_resolved?: boolean
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: string
          title: string
          message: string
          data: Json
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: string
          title: string
          message: string
          data: Json
          is_read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: string
          title?: string
          message?: string
          data?: Json
          is_read?: boolean
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
} 