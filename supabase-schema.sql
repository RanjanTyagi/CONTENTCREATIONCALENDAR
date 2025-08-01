-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create custom types
CREATE TYPE user_role AS ENUM ('admin', 'team_member', 'client');
CREATE TYPE content_status AS ENUM ('draft', 'approved', 'published');
CREATE TYPE content_platform AS ENUM ('instagram', 'facebook', 'twitter', 'linkedin', 'tiktok', 'youtube', 'blog', 'email');
CREATE TYPE integration_type AS ENUM ('google_sheets', 'notion', 'slack', 'trello', 'gmail', 'bigquery');
CREATE TYPE integration_status AS ENUM ('active', 'inactive', 'error');
CREATE TYPE notification_type AS ENUM ('content_approval', 'due_date_reminder', 'mention', 'system');
CREATE TYPE notification_status AS ENUM ('unread', 'read', 'archived');

-- Create profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role user_role DEFAULT 'team_member',
  company TEXT,
  position TEXT,
  bio TEXT,
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create projects table
CREATE TABLE projects (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  team_members UUID[] DEFAULT '{}',
  clients UUID[] DEFAULT '{}',
  settings JSONB DEFAULT '{}',
  brand_guidelines JSONB DEFAULT '{}',
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create knowledge_files table
CREATE TABLE knowledge_files (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  file_path TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  file_type TEXT NOT NULL,
  uploaded_by UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create content_items table
CREATE TABLE content_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  content TEXT,
  status content_status DEFAULT 'draft',
  platform content_platform NOT NULL,
  scheduled_date TIMESTAMP WITH TIME ZONE,
  due_date TIMESTAMP WITH TIME ZONE,
  created_by UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  assigned_to UUID REFERENCES profiles(id) ON DELETE CASCADE,
  tags TEXT[] DEFAULT '{}',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create ai_responses table
CREATE TABLE ai_responses (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  content_item_id UUID REFERENCES content_items(id) ON DELETE SET NULL,
  prompt TEXT NOT NULL,
  response TEXT NOT NULL,
  task_type TEXT NOT NULL,
  context JSONB DEFAULT '{}',
  created_by UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create integrations table
CREATE TABLE integrations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  type integration_type NOT NULL,
  name TEXT NOT NULL,
  status integration_status DEFAULT 'inactive',
  config JSONB DEFAULT '{}',
  credentials JSONB DEFAULT '{}',
  last_sync TIMESTAMP WITH TIME ZONE,
  created_by UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create comments table
CREATE TABLE comments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  content_item_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_by UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create notifications table
CREATE TABLE notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  content_item_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
  type notification_type NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  status notification_status DEFAULT 'unread',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create analytics table
CREATE TABLE analytics (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  content_item_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
  metric_name TEXT NOT NULL,
  metric_value NUMERIC NOT NULL,
  date DATE NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_projects_owner_id ON projects(owner_id);
CREATE INDEX idx_projects_team_members ON projects USING GIN(team_members);
CREATE INDEX idx_content_items_project_id ON content_items(project_id);
CREATE INDEX idx_content_items_status ON content_items(status);
CREATE INDEX idx_content_items_scheduled_date ON content_items(scheduled_date);
CREATE INDEX idx_knowledge_files_project_id ON knowledge_files(project_id);
CREATE INDEX idx_ai_responses_project_id ON ai_responses(project_id);
CREATE INDEX idx_integrations_project_id ON integrations(project_id);
CREATE INDEX idx_comments_project_id ON comments(project_id);
CREATE INDEX idx_comments_content_item_id ON comments(content_item_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_status ON notifications(status);
CREATE INDEX idx_analytics_project_id ON analytics(project_id);
CREATE INDEX idx_analytics_date ON analytics(date);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_knowledge_files_updated_at BEFORE UPDATE ON knowledge_files FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_content_items_updated_at BEFORE UPDATE ON content_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_integrations_updated_at BEFORE UPDATE ON integrations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_comments_updated_at BEFORE UPDATE ON comments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for profiles
CREATE POLICY "Users can view their own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Create RLS policies for projects
CREATE POLICY "Users can view projects they own or are members of" ON projects FOR SELECT USING (
  owner_id = auth.uid() OR 
  auth.uid() = ANY(team_members) OR 
  auth.uid() = ANY(clients) OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Users can create projects" ON projects FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Users can update projects they own" ON projects FOR UPDATE USING (owner_id = auth.uid());
CREATE POLICY "Admins can update any project" ON projects FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Users can delete projects they own" ON projects FOR DELETE USING (owner_id = auth.uid());
CREATE POLICY "Admins can delete any project" ON projects FOR DELETE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Create RLS policies for knowledge_files
CREATE POLICY "Users can view files in their projects" ON knowledge_files FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE id = knowledge_files.project_id 
    AND (owner_id = auth.uid() OR auth.uid() = ANY(team_members) OR auth.uid() = ANY(clients))
  ) OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Users can upload files to their projects" ON knowledge_files FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE id = knowledge_files.project_id 
    AND (owner_id = auth.uid() OR auth.uid() = ANY(team_members))
  )
);
CREATE POLICY "Users can update files in their projects" ON knowledge_files FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE id = knowledge_files.project_id 
    AND (owner_id = auth.uid() OR auth.uid() = ANY(team_members))
  )
);
CREATE POLICY "Users can delete files in their projects" ON knowledge_files FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE id = knowledge_files.project_id 
    AND (owner_id = auth.uid() OR auth.uid() = ANY(team_members))
  )
);

-- Create RLS policies for content_items
CREATE POLICY "Users can view content in their projects" ON content_items FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE id = content_items.project_id 
    AND (owner_id = auth.uid() OR auth.uid() = ANY(team_members) OR auth.uid() = ANY(clients))
  ) OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Users can create content in their projects" ON content_items FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE id = content_items.project_id 
    AND (owner_id = auth.uid() OR auth.uid() = ANY(team_members))
  )
);
CREATE POLICY "Users can update content in their projects" ON content_items FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE id = content_items.project_id 
    AND (owner_id = auth.uid() OR auth.uid() = ANY(team_members))
  )
);
CREATE POLICY "Users can delete content in their projects" ON content_items FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE id = content_items.project_id 
    AND (owner_id = auth.uid() OR auth.uid() = ANY(team_members))
  )
);

-- Create RLS policies for ai_responses
CREATE POLICY "Users can view AI responses in their projects" ON ai_responses FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE id = ai_responses.project_id 
    AND (owner_id = auth.uid() OR auth.uid() = ANY(team_members) OR auth.uid() = ANY(clients))
  ) OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Users can create AI responses in their projects" ON ai_responses FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE id = ai_responses.project_id 
    AND (owner_id = auth.uid() OR auth.uid() = ANY(team_members))
  )
);

-- Create RLS policies for integrations
CREATE POLICY "Users can view integrations in their projects" ON integrations FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE id = integrations.project_id 
    AND (owner_id = auth.uid() OR auth.uid() = ANY(team_members))
  ) OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Users can create integrations in their projects" ON integrations FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE id = integrations.project_id 
    AND (owner_id = auth.uid() OR auth.uid() = ANY(team_members))
  )
);
CREATE POLICY "Users can update integrations in their projects" ON integrations FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE id = integrations.project_id 
    AND (owner_id = auth.uid() OR auth.uid() = ANY(team_members))
  )
);
CREATE POLICY "Users can delete integrations in their projects" ON integrations FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE id = integrations.project_id 
    AND (owner_id = auth.uid() OR auth.uid() = ANY(team_members))
  )
);

-- Create RLS policies for comments
CREATE POLICY "Users can view comments in their projects" ON comments FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE id = comments.project_id 
    AND (owner_id = auth.uid() OR auth.uid() = ANY(team_members) OR auth.uid() = ANY(clients))
  ) OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Users can create comments in their projects" ON comments FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE id = comments.project_id 
    AND (owner_id = auth.uid() OR auth.uid() = ANY(team_members))
  )
);
CREATE POLICY "Users can update their own comments" ON comments FOR UPDATE USING (created_by = auth.uid());
CREATE POLICY "Users can delete their own comments" ON comments FOR DELETE USING (created_by = auth.uid());

-- Create RLS policies for notifications
CREATE POLICY "Users can view their own notifications" ON notifications FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can update their own notifications" ON notifications FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can delete their own notifications" ON notifications FOR DELETE USING (user_id = auth.uid());

-- Create RLS policies for analytics
CREATE POLICY "Users can view analytics in their projects" ON analytics FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE id = analytics.project_id 
    AND (owner_id = auth.uid() OR auth.uid() = ANY(team_members))
  ) OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Users can create analytics in their projects" ON analytics FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE id = analytics.project_id 
    AND (owner_id = auth.uid() OR auth.uid() = ANY(team_members))
  )
);

-- Create function to handle new user registration
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user registration
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Create function to get user's accessible projects
CREATE OR REPLACE FUNCTION get_user_projects(user_uuid UUID)
RETURNS TABLE (
  id UUID,
  name TEXT,
  description TEXT,
  owner_id UUID,
  team_members UUID[],
  clients UUID[],
  settings JSONB,
  brand_guidelines JSONB,
  status TEXT,
  created_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT p.*
  FROM projects p
  WHERE p.owner_id = user_uuid 
     OR user_uuid = ANY(p.team_members) 
     OR user_uuid = ANY(p.clients)
     OR EXISTS (
       SELECT 1 FROM profiles 
       WHERE id = user_uuid AND role = 'admin'
     );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated; 