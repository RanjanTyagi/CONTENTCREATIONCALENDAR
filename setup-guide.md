# Content Calendar Generator - Setup Guide

## 🚀 Quick Start

Follow these steps to get your Content Calendar Generator up and running:

### 1. Install Dependencies

First, install all the required packages:

```bash
npm install
```

### 2. Set Up Supabase

#### A. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Create a new project
3. Wait for the project to be ready (this may take a few minutes)

#### B. Get Your Supabase Credentials

1. Go to your project dashboard
2. Navigate to **Settings** → **API**
3. Copy the following values:
   - **Project URL** (e.g., `https://your-project.supabase.co`)
   - **Anon/Public Key** (starts with `eyJ...`)
   - **Service Role Key** (starts with `eyJ...`)

#### C. Set Up Database Schema

1. Go to **SQL Editor** in your Supabase dashboard
2. Copy and paste the contents of `supabase-schema.sql` into the editor
3. Click **Run** to execute the schema
4. Copy and paste the contents of `supabase-storage-policies.sql` into the editor
5. Click **Run** to execute the storage policies

#### D. Configure Authentication

1. Go to **Authentication** → **Settings**
2. Under **Site URL**, add: `http://localhost:3000` (for development)
3. Under **Redirect URLs**, add: `http://localhost:3000/auth/callback`
4. Save the changes

### 3. Set Up Environment Variables

1. Copy `.env.local` to create your environment file:
   ```bash
   cp .env.local .env.local
   ```

2. Update `.env.local` with your actual values:
   ```env
   # Supabase Configuration
   NEXT_PUBLIC_SUPABASE_URL=your_actual_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_actual_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_actual_supabase_service_role_key

   # Hugging Face API (Optional - for AI features)
   HUGGING_FACE_API_KEY=your_hugging_face_api_key

   # Google APIs (Optional - for Google Sheets integration)
   GOOGLE_SHEETS_CLIENT_ID=your_google_client_id
   GOOGLE_SHEETS_CLIENT_SECRET=your_google_client_secret
   GOOGLE_SHEETS_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
   ```

### 4. Get API Keys (Optional)

#### Hugging Face API Key
1. Go to [huggingface.co](https://huggingface.co)
2. Sign up/login and go to **Settings** → **Access Tokens**
3. Create a new token with **Read** permissions
4. Copy the token to your `.env.local`

#### Google API Keys (for Google Sheets integration)
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing one
3. Enable **Google Sheets API**
4. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
5. Set up OAuth consent screen
6. Add authorized redirect URIs: `http://localhost:3000/api/auth/google/callback`
7. Copy the Client ID and Client Secret to your `.env.local`

### 5. Run the Application

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### 6. Create Your First Admin User

1. Open the application in your browser
2. Click **Sign Up** to create your first account
3. After signing up, you'll need to manually set your role to 'admin' in the database:
   ```sql
   UPDATE profiles 
   SET role = 'admin' 
   WHERE email = 'your-email@example.com';
   ```

## 🏗️ Project Structure

```
content-calendar-generator/
├── app/                    # Next.js App Router
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── auth-form.tsx     # Authentication forms
│   ├── dashboard.tsx     # Main dashboard
│   ├── project-list.tsx  # Project management
│   ├── content-calendar.tsx # Calendar interface
│   ├── ai-assistant.tsx  # AI features
│   ├── knowledge-files.tsx # File management
│   ├── integrations.tsx  # External integrations
│   └── admin-panel.tsx   # Admin interface
├── lib/                  # Utility libraries
│   ├── supabase.ts       # Supabase client & helpers
│   └── ai.ts            # AI service
├── types/               # TypeScript definitions
│   ├── index.ts         # Core types
│   └── supabase.ts      # Database types
├── utils/               # Utility functions
│   └── index.ts         # Common utilities
├── supabase-schema.sql  # Database schema
├── supabase-storage-policies.sql # Storage policies
└── setup-guide.md       # This file
```

## 🔧 Configuration Options

### Customizing Brand Guidelines

You can customize the default brand guidelines in the project settings:

```typescript
// Example brand guidelines structure
{
  "tone": "professional",
  "colors": ["#3B82F6", "#10B981", "#F59E0B"],
  "fonts": ["Inter", "Arial"],
  "emoji_rules": ["minimal", "professional"],
  "word_usage": {
    "preferred": ["innovative", "sustainable", "efficient"],
    "avoid": ["old", "outdated", "slow"]
  }
}
```

### Adding Custom Integrations

To add new integrations, update the `IntegrationType` enum in `types/index.ts`:

```typescript
export type IntegrationType = 
  | 'google_sheets' 
  | 'notion' 
  | 'slack' 
  | 'trello' 
  | 'gmail' 
  | 'bigquery'
  | 'your_custom_integration'; // Add your new integration
```

## 🚀 Deployment to Vercel

### 1. Prepare for Deployment

1. Update your Supabase redirect URLs to include your production domain
2. Set up environment variables in Vercel dashboard
3. Ensure all API keys are configured

### 2. Deploy

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Or connect to GitHub for automatic deployments
```

### 3. Environment Variables in Vercel

Add these environment variables in your Vercel project settings:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `HUGGING_FACE_API_KEY`
- `GOOGLE_SHEETS_CLIENT_ID`
- `GOOGLE_SHEETS_CLIENT_SECRET`

## 🐛 Troubleshooting

### Common Issues

1. **Authentication not working**
   - Check Supabase URL and keys in `.env.local`
   - Verify redirect URLs in Supabase Auth settings
   - Ensure RLS policies are properly set up

2. **Database errors**
   - Run the schema SQL files in the correct order
   - Check that all tables and policies were created
   - Verify user permissions

3. **File upload issues**
   - Ensure storage buckets are created
   - Check storage policies are applied
   - Verify file size limits

4. **AI features not working**
   - Check Hugging Face API key is valid
   - Verify API quota and limits
   - Check network connectivity

### Getting Help

1. Check the browser console for errors
2. Review Supabase logs in the dashboard
3. Verify all environment variables are set correctly
4. Ensure all dependencies are installed

## 📝 Next Steps

After setup, you can:

1. **Create your first project** and start adding content
2. **Upload brand guidelines** to customize AI responses
3. **Connect external tools** like Google Sheets
4. **Invite team members** to collaborate
5. **Customize the UI** to match your brand

## 🎉 You're Ready!

Your Content Calendar Generator is now set up and ready to use! Start creating projects, uploading content, and leveraging AI to generate amazing content ideas. 