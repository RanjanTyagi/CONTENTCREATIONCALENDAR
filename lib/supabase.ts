import { createClient } from '@supabase/supabase-js'
import { Database } from '@/types/supabase'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

export const supabaseAdmin = createClient<Database>(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
)

// Auth helpers
export const signUp = async (email: string, password: string, fullName: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        role: 'team_member'
      }
    }
  })
  return { data, error }
}

export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })
  return { data, error }
}

export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  return { error }
}

export const resetPassword = async (email: string) => {
  const { data, error } = await supabase.auth.resetPasswordForEmail(email)
  return { data, error }
}

export const updatePassword = async (password: string) => {
  const { data, error } = await supabase.auth.updateUser({
    password
  })
  return { data, error }
}

// User profile helpers
export const getUserProfile = async (userId: string) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  return { data, error }
}

export const updateUserProfile = async (userId: string, updates: any) => {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()
  return { data, error }
}

// Project helpers
export const createProject = async (projectData: any) => {
  const { data, error } = await supabase
    .from('projects')
    .insert(projectData)
    .select()
    .single()
  return { data, error }
}

export const getProjects = async (userId: string) => {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .or(`owner_id.eq.${userId},team_members.cs.{${userId}}`)
    .eq('status', 'active')
  return { data, error }
}

export const getProject = async (projectId: string) => {
  const { data, error } = await supabase
    .from('projects')
    .select(`
      *,
      project_members(
        *,
        profiles(*)
      )
    `)
    .eq('id', projectId)
    .single()
  return { data, error }
}

// Content helpers
export const createContentItem = async (contentData: any) => {
  const { data, error } = await supabase
    .from('content_items')
    .insert(contentData)
    .select()
    .single()
  return { data, error }
}

export const getContentItems = async (projectId: string) => {
  const { data, error } = await supabase
    .from('content_items')
    .select(`
      *,
      profiles!content_items_created_by_fkey(*)
    `)
    .eq('project_id', projectId)
    .order('scheduled_date', { ascending: true })
  return { data, error }
}

export const updateContentItem = async (id: string, updates: any) => {
  const { data, error } = await supabase
    .from('content_items')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  return { data, error }
}

export const deleteContentItem = async (id: string) => {
  const { error } = await supabase
    .from('content_items')
    .delete()
    .eq('id', id)
  return { error }
}

export const deleteProject = async (id: string) => {
  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id)
  return { error }
}

// File upload helpers
export const uploadFile = async (file: File, path: string) => {
  const { data, error } = await supabase.storage
    .from('knowledge-files')
    .upload(path, file)
  return { data, error }
}

export const getFileUrl = (path: string) => {
  const { data } = supabase.storage
    .from('knowledge-files')
    .getPublicUrl(path)
  return data.publicUrl
}

export const deleteFile = async (path: string) => {
  const { error } = await supabase.storage
    .from('knowledge-files')
    .remove([path])
  return { error }
}

// Knowledge file helpers
export const createKnowledgeFile = async (fileData: any) => {
  const { data, error } = await supabase
    .from('knowledge_files')
    .insert(fileData)
    .select()
    .single()
  return { data, error }
}

export const getKnowledgeFiles = async (projectId: string) => {
  const { data, error } = await supabase
    .from('knowledge_files')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false })
  return { data, error }
}

// AI response helpers
export const createAIResponse = async (responseData: any) => {
  const { data, error } = await supabase
    .from('ai_responses')
    .insert(responseData)
    .select()
    .single()
  return { data, error }
}

export const getAIResponses = async (projectId: string) => {
  const { data, error } = await supabase
    .from('ai_responses')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false })
  return { data, error }
}

// Integration helpers
export const createIntegration = async (integrationData: any) => {
  const { data, error } = await supabase
    .from('integrations')
    .insert(integrationData)
    .select()
    .single()
  return { data, error }
}

export const getIntegrations = async (projectId: string) => {
  const { data, error } = await supabase
    .from('integrations')
    .select('*')
    .eq('project_id', projectId)
    .eq('is_active', true)
  return { data, error }
}

// Comment helpers
export const createComment = async (commentData: any) => {
  const { data, error } = await supabase
    .from('comments')
    .insert(commentData)
    .select(`
      *,
      profiles(*)
    `)
    .single()
  return { data, error }
}

export const getComments = async (contentItemId: string) => {
  const { data, error } = await supabase
    .from('comments')
    .select(`
      *,
      profiles(*)
    `)
    .eq('content_item_id', contentItemId)
    .order('created_at', { ascending: true })
  return { data, error }
}

// Notification helpers
export const createNotification = async (notificationData: any) => {
  const { data, error } = await supabase
    .from('notifications')
    .insert(notificationData)
    .select()
    .single()
  return { data, error }
}

export const getNotifications = async (userId: string) => {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  return { data, error }
}

export const markNotificationAsRead = async (id: string) => {
  const { data, error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', id)
    .select()
    .single()
  return { data, error }
} 