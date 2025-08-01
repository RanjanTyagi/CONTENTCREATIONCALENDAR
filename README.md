# Content Calendar Generator

A full-stack, production-ready AI-powered content calendar management web application built with React (TypeScript), Supabase, and Hugging Face API.

## 🚀 Features

### Core Functionality
- **Multi-User & Role Management**: Admin, Team Member, and Client roles with role-based access control
- **Multi-Project Support**: Create and manage multiple content calendar projects
- **AI-Powered Content Generation**: Generate content ideas, posts, and suggestions using Hugging Face API
- **Smart Content Calendar**: Drag-and-drop calendar interface with FullCalendar integration
- **Knowledge File Management**: Upload and organize brand guidelines, briefs, and reference materials
- **Brand Guidelines Enforcement**: AI follows uploaded brand files for tone, color, and word usage

### Advanced Features
- **External Integrations**: Connect with Google Sheets, Notion, Slack, Trello, and Gmail
- **Real-time Collaboration**: Team collaboration with comments and notifications
- **Content Workflow**: Draft → Review → Approved → Published workflow
- **Analytics Dashboard**: Track content performance and system metrics
- **Admin Panel**: Comprehensive admin interface for user and project management

### Technical Features
- **Modern UI/UX**: Clean, minimal design inspired by augment.co with dark/light mode
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Real-time Updates**: Live collaboration and notifications
- **File Upload**: Support for PDF, DOCX, TXT, images, and videos
- **Search & Filtering**: Advanced search and filtering capabilities
- **Export/Import**: CSV export and Google Sheets integration

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Next.js 14** with App Router
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **FullCalendar** for calendar interface
- **React Hook Form** with Zod validation
- **React Query** for data fetching
- **Lucide React** for icons

### Backend
- **Supabase** for authentication, database, and storage
- **PostgreSQL** database
- **Hugging Face API** for AI capabilities
- **Google APIs** for Sheets integration

### Development Tools
- **TypeScript** for type safety
- **ESLint** for code linting
- **Prettier** for code formatting
- **React Query DevTools** for debugging

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account
- Hugging Face API key (optional)

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd content-calendar-generator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env.local
   ```
   
   Fill in your environment variables:
   ```env
   # Supabase Configuration
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

   # Hugging Face API
   HUGGING_FACE_API_KEY=your_hugging_face_api_key

   # Google APIs (Optional)
   GOOGLE_SHEETS_CLIENT_ID=your_google_client_id
   GOOGLE_SHEETS_CLIENT_SECRET=your_google_client_secret
   ```

4. **Set up Supabase Database**
   
   Create the following tables in your Supabase database:

   ```sql
   -- Enable Row Level Security
   ALTER TABLE auth.users ENABLE ROW LEVEL SECURITY;

   -- Profiles table
   CREATE TABLE profiles (
     id UUID REFERENCES auth.users(id) PRIMARY KEY,
     email TEXT UNIQUE NOT NULL,
     full_name TEXT NOT NULL,
     avatar_url TEXT,
     role TEXT CHECK (role IN ('admin', 'team_member', 'client')) DEFAULT 'team_member',
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     is_active BOOLEAN DEFAULT true
   );

   -- Projects table
   CREATE TABLE projects (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     name TEXT NOT NULL,
     description TEXT,
     owner_id UUID REFERENCES profiles(id) NOT NULL,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     is_active BOOLEAN DEFAULT true,
     settings JSONB DEFAULT '{}',
     brand_guidelines JSONB
   );

   -- Project members table
   CREATE TABLE project_members (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
     user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
     role TEXT CHECK (role IN ('owner', 'editor', 'viewer')) DEFAULT 'viewer',
     permissions TEXT[] DEFAULT '{}',
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     UNIQUE(project_id, user_id)
   );

   -- Content items table
   CREATE TABLE content_items (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
     title TEXT NOT NULL,
     content TEXT NOT NULL,
     status TEXT CHECK (status IN ('draft', 'review', 'approved', 'published', 'archived')) DEFAULT 'draft',
     platform TEXT NOT NULL,
     scheduled_date TIMESTAMP WITH TIME ZONE NOT NULL,
     created_by UUID REFERENCES profiles(id) NOT NULL,
     assigned_to UUID REFERENCES profiles(id),
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     metadata JSONB DEFAULT '{}',
     ai_generated BOOLEAN DEFAULT false,
     ai_prompt TEXT
   );

   -- Knowledge files table
   CREATE TABLE knowledge_files (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
     name TEXT NOT NULL,
     file_path TEXT NOT NULL,
     file_type TEXT NOT NULL,
     file_size INTEGER NOT NULL,
     uploaded_by UUID REFERENCES profiles(id) NOT NULL,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     metadata JSONB DEFAULT '{}'
   );

   -- AI responses table
   CREATE TABLE ai_responses (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     content_item_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
     project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
     prompt TEXT NOT NULL,
     response TEXT NOT NULL,
     model_used TEXT NOT NULL,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     metadata JSONB DEFAULT '{}'
   );

   -- Integrations table
   CREATE TABLE integrations (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
     type TEXT CHECK (type IN ('google_sheets', 'notion', 'slack', 'trello', 'gmail')) NOT NULL,
     name TEXT NOT NULL,
     config JSONB NOT NULL,
     is_active BOOLEAN DEFAULT true,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     last_sync TIMESTAMP WITH TIME ZONE
   );

   -- Comments table
   CREATE TABLE comments (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     content_item_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
     user_id UUID REFERENCES profiles(id) NOT NULL,
     content TEXT NOT NULL,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     parent_id UUID REFERENCES comments(id) ON DELETE CASCADE,
     is_resolved BOOLEAN DEFAULT false
   );

   -- Notifications table
   CREATE TABLE notifications (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     user_id UUID REFERENCES profiles(id) NOT NULL,
     type TEXT NOT NULL,
     title TEXT NOT NULL,
     message TEXT NOT NULL,
     data JSONB DEFAULT '{}',
     is_read BOOLEAN DEFAULT false,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

   -- Enable RLS on all tables
   ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
   ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
   ALTER TABLE project_members ENABLE ROW LEVEL SECURITY;
   ALTER TABLE content_items ENABLE ROW LEVEL SECURITY;
   ALTER TABLE knowledge_files ENABLE ROW LEVEL SECURITY;
   ALTER TABLE ai_responses ENABLE ROW LEVEL SECURITY;
   ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;
   ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
   ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
   ```

5. **Set up Supabase Storage**
   
   Create a storage bucket named `knowledge-files` with the following policy:
   ```sql
   CREATE POLICY "Users can upload files to their projects" ON storage.objects
   FOR INSERT WITH CHECK (
     bucket_id = 'knowledge-files' AND
     auth.uid() IN (
       SELECT pm.user_id FROM project_members pm
       WHERE pm.project_id::text = (storage.foldername(name))[1]
     )
   );

   CREATE POLICY "Users can view files from their projects" ON storage.objects
   FOR SELECT USING (
     bucket_id = 'knowledge-files' AND
     auth.uid() IN (
       SELECT pm.user_id FROM project_members pm
       WHERE pm.project_id::text = (storage.foldername(name))[1]
     )
   );
   ```

6. **Run the development server**
   ```bash
   npm run dev
   ```

7. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🚀 Deployment

### Deploy to Vercel

1. **Push your code to GitHub**

2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Add your environment variables
   - Deploy!

### Environment Variables for Production

Make sure to set these environment variables in your Vercel dashboard:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
HUGGING_FACE_API_KEY=your_hugging_face_api_key
GOOGLE_SHEETS_CLIENT_ID=your_google_client_id
GOOGLE_SHEETS_CLIENT_SECRET=your_google_client_secret
```

## 📁 Project Structure

```
content-calendar-generator/
├── app/                    # Next.js app directory
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── auth-form.tsx     # Authentication form
│   ├── dashboard.tsx     # Main dashboard
│   ├── project-list.tsx  # Project management
│   ├── content-calendar.tsx # Calendar interface
│   ├── ai-assistant.tsx  # AI features
│   ├── knowledge-files.tsx # File management
│   ├── integrations.tsx  # External integrations
│   ├── admin-panel.tsx   # Admin interface
│   └── providers.tsx     # Context providers
├── lib/                  # Utility libraries
│   ├── supabase.ts       # Supabase client
│   └── ai.ts            # AI service
├── types/               # TypeScript types
│   ├── index.ts         # Main types
│   └── supabase.ts      # Database types
├── utils/               # Utility functions
│   └── index.ts         # Helper functions
├── public/              # Static assets
├── package.json         # Dependencies
├── tailwind.config.js   # Tailwind configuration
├── tsconfig.json        # TypeScript configuration
└── README.md           # This file
```

## 🔧 Configuration

### Customizing the Theme

Edit `tailwind.config.js` to customize colors, fonts, and other design tokens:

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          // Your custom primary colors
        },
        // Other custom colors
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
}
```

### AI Configuration

Modify `lib/ai.ts` to use different AI models or adjust parameters:

```typescript
// Change the default model
const response = await this.makeRequest('your-preferred-model', {
  // Adjust parameters
  parameters: {
    max_length: 200,
    temperature: 0.8,
    // Other parameters
  },
})
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/your-repo/issues) page
2. Create a new issue with detailed information
3. Contact the maintainers

## 🙏 Acknowledgments

- [Supabase](https://supabase.com) for the backend infrastructure
- [Hugging Face](https://huggingface.co) for AI capabilities
- [FullCalendar](https://fullcalendar.io) for the calendar component
- [Tailwind CSS](https://tailwindcss.com) for the styling framework
- [Framer Motion](https://www.framer.com/motion/) for animations

---

Built with ❤️ using modern web technologies 