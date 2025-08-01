export interface User {
  id: string
  email: string
  full_name: string
  avatar_url?: string
  role: UserRole
  created_at: string
  updated_at: string
  is_active: boolean
}

export type UserRole = 'admin' | 'team_member' | 'client'

export interface Project {
  id: string
  name: string
  description?: string
  owner_id: string
  team_members: string[]
  clients: string[]
  settings: ProjectSettings
  brand_guidelines?: BrandGuidelines
  status: string
  created_at: string
  updated_at: string
}

export interface ProjectSettings {
  timezone: string
  working_hours: {
    start: string
    end: string
  }
  default_platforms: string[]
  approval_workflow: boolean
  auto_publish: boolean
}

export interface BrandGuidelines {
  tone_of_voice: string
  color_palette: string[]
  font_preferences: string[]
  emoji_rules: string[]
  word_restrictions: string[]
  hashtag_guidelines: string[]
}

export interface ProjectMember {
  id: string
  project_id: string
  user_id: string
  role: ProjectRole
  permissions: Permission[]
  created_at: string
}

export type ProjectRole = 'owner' | 'editor' | 'viewer'
export type Permission = 'create' | 'edit' | 'delete' | 'approve' | 'publish'

export interface ContentItem {
  id: string
  project_id: string
  title: string
  content: string
  status: ContentStatus
  platform: string
  scheduled_date: string
  created_by: string
  assigned_to?: string
  created_at: string
  updated_at: string
  metadata: ContentMetadata
  ai_generated: boolean
  ai_prompt?: string
}

export type ContentStatus = 'draft' | 'review' | 'approved' | 'published' | 'archived'

export interface ContentMetadata {
  tags: string[]
  hashtags: string[]
  mentions: string[]
  media_urls: string[]
  external_links: string[]
  seo_keywords: string[]
  target_audience: string[]
}

export interface KnowledgeFile {
  id: string
  project_id: string
  name: string
  file_path: string
  file_type: string
  file_size: number
  uploaded_by: string
  created_at: string
  metadata: FileMetadata
}

export interface FileMetadata {
  extracted_text?: string
  summary?: string
  keywords: string[]
  document_type: 'brand_guidelines' | 'brief' | 'reference' | 'other'
}

export interface AIResponse {
  id: string
  content_item_id?: string
  project_id: string
  prompt: string
  response: string
  model_used: string
  created_at: string
  metadata: AIResponseMetadata
}

export interface AIResponseMetadata {
  tokens_used: number
  confidence_score: number
  suggestions: string[]
  brand_compliance: boolean
}

export interface Integration {
  id: string
  project_id: string
  type: IntegrationType
  name: string
  config: IntegrationConfig
  is_active: boolean
  created_at: string
  last_sync?: string
}

export type IntegrationType = 'google_sheets' | 'notion' | 'slack' | 'trello' | 'gmail'

export interface IntegrationConfig {
  api_key?: string
  webhook_url?: string
  sync_frequency: 'manual' | 'hourly' | 'daily' | 'weekly'
  sync_direction: 'import' | 'export' | 'bidirectional'
  mappings: Record<string, string>
}

export interface Comment {
  id: string
  content_item_id: string
  user_id: string
  content: string
  created_at: string
  updated_at: string
  parent_id?: string
  is_resolved: boolean
}

export interface Notification {
  id: string
  user_id: string
  type: NotificationType
  title: string
  message: string
  data: Record<string, any>
  is_read: boolean
  created_at: string
}

export type NotificationType = 
  | 'content_approved' 
  | 'content_rejected' 
  | 'content_due' 
  | 'comment_added' 
  | 'project_invite' 
  | 'role_changed'

export interface CalendarEvent {
  id: string
  title: string
  start: string
  end: string
  allDay: boolean
  content_item_id?: string
  project_id: string
  color?: string
  extendedProps: {
    status: ContentStatus
    platform: string
    assigned_to?: string
  }
}

export interface Analytics {
  project_id: string
  date: string
  metrics: {
    total_content: number
    published_content: number
    engagement_rate: number
    completion_rate: number
  }
}

export interface ApiResponse<T> {
  data: T
  error: string | null
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  hasMore: boolean
} 