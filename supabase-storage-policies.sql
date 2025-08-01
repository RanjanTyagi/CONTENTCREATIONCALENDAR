-- Create storage buckets
INSERT INTO storage.buckets (id, name, public) VALUES 
  ('knowledge-files', 'knowledge-files', false),
  ('project-assets', 'project-assets', false),
  ('user-avatars', 'user-avatars', true);

-- Storage policies for knowledge-files bucket
CREATE POLICY "Users can upload knowledge files to their projects" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'knowledge-files' AND
    EXISTS (
      SELECT 1 FROM projects p
      JOIN knowledge_files kf ON p.id = kf.project_id
      WHERE kf.file_path = storage.foldername(name) || '/' || storage.filename(name)
      AND (p.owner_id = auth.uid() OR auth.uid() = ANY(p.team_members))
    )
  );

CREATE POLICY "Users can view knowledge files in their projects" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'knowledge-files' AND
    EXISTS (
      SELECT 1 FROM projects p
      JOIN knowledge_files kf ON p.id = kf.project_id
      WHERE kf.file_path = storage.foldername(name) || '/' || storage.filename(name)
      AND (p.owner_id = auth.uid() OR auth.uid() = ANY(p.team_members) OR auth.uid() = ANY(p.clients))
    ) OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Users can update knowledge files in their projects" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'knowledge-files' AND
    EXISTS (
      SELECT 1 FROM projects p
      JOIN knowledge_files kf ON p.id = kf.project_id
      WHERE kf.file_path = storage.foldername(name) || '/' || storage.filename(name)
      AND (p.owner_id = auth.uid() OR auth.uid() = ANY(p.team_members))
    )
  );

CREATE POLICY "Users can delete knowledge files in their projects" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'knowledge-files' AND
    EXISTS (
      SELECT 1 FROM projects p
      JOIN knowledge_files kf ON p.id = kf.project_id
      WHERE kf.file_path = storage.foldername(name) || '/' || storage.filename(name)
      AND (p.owner_id = auth.uid() OR auth.uid() = ANY(p.team_members))
    )
  );

-- Storage policies for project-assets bucket
CREATE POLICY "Users can upload project assets" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'project-assets' AND
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id::text = storage.foldername(name)
      AND (p.owner_id = auth.uid() OR auth.uid() = ANY(p.team_members))
    )
  );

CREATE POLICY "Users can view project assets" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'project-assets' AND
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id::text = storage.foldername(name)
      AND (p.owner_id = auth.uid() OR auth.uid() = ANY(p.team_members) OR auth.uid() = ANY(p.clients))
    ) OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Users can update project assets" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'project-assets' AND
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id::text = storage.foldername(name)
      AND (p.owner_id = auth.uid() OR auth.uid() = ANY(p.team_members))
    )
  );

CREATE POLICY "Users can delete project assets" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'project-assets' AND
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id::text = storage.foldername(name)
      AND (p.owner_id = auth.uid() OR auth.uid() = ANY(p.team_members))
    )
  );

-- Storage policies for user-avatars bucket (public read, authenticated write)
CREATE POLICY "Anyone can view user avatars" ON storage.objects
  FOR SELECT USING (bucket_id = 'user-avatars');

CREATE POLICY "Users can upload their own avatar" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'user-avatars' AND
    auth.uid()::text = storage.foldername(name)
  );

CREATE POLICY "Users can update their own avatar" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'user-avatars' AND
    auth.uid()::text = storage.foldername(name)
  );

CREATE POLICY "Users can delete their own avatar" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'user-avatars' AND
    auth.uid()::text = storage.foldername(name)
  ); 