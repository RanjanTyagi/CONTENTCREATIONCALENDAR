# 🚀 Quick Start - Content Calendar Generator

## ⚡ Get Running in 5 Minutes

### 1. Install & Start
```bash
npm run setup
```

### 2. Set Up Supabase (Required)
1. Go to [supabase.com](https://supabase.com) → Create new project
2. Copy your project URL and keys from **Settings** → **API**
3. Create `.env.local` with your credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_key
   ```

### 3. Set Up Database
1. In Supabase dashboard → **SQL Editor**
2. Run `supabase-schema.sql` (copy & paste)
3. Run `supabase-storage-policies.sql` (copy & paste)

### 4. Configure Auth
1. Supabase → **Authentication** → **Settings**
2. Add Site URL: `http://localhost:3000`
3. Add Redirect URL: `http://localhost:3000/auth/callback`

### 5. Create Admin User
1. Open `http://localhost:3000` → Sign up
2. In Supabase SQL Editor, run:
   ```sql
   UPDATE profiles SET role = 'admin' WHERE email = 'your-email@example.com';
   ```

## 🎯 What You Get

✅ **Multi-User System** - Admin, Team Member, Client roles  
✅ **Project Management** - Create and manage multiple content calendars  
✅ **AI-Powered Content** - Generate ideas using Hugging Face API  
✅ **File Management** - Upload brand guidelines and documents  
✅ **Calendar Interface** - Drag-and-drop content scheduling  
✅ **External Integrations** - Google Sheets, Notion, Slack, etc.  
✅ **Modern UI** - Clean, responsive design with dark/light mode  

## 🔧 Optional Setup

### AI Features (Hugging Face)
1. Get API key from [huggingface.co](https://huggingface.co)
2. Add to `.env.local`: `HUGGING_FACE_API_KEY=your_key`

### Google Sheets Integration
1. Set up Google Cloud project
2. Enable Google Sheets API
3. Add OAuth credentials to `.env.local`

## 📚 Full Documentation
See `setup-guide.md` for detailed instructions and troubleshooting.

## 🚀 Deploy to Production
```bash
npm run build
vercel
```

---

**Need help?** Check the browser console, Supabase logs, or review the setup guide! 