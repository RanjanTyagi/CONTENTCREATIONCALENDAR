import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Content Calendar Generator - AI-Powered Content Management',
  description: 'Streamline your content creation with AI-powered content calendar management. Plan, create, and schedule content across multiple platforms with ease.',
  keywords: 'content calendar, AI content generation, social media management, content planning, marketing automation',
  authors: [{ name: 'Content Calendar Team' }],
  creator: 'Content Calendar Generator',
  publisher: 'Content Calendar Generator',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://content-calendar-generator.vercel.app'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://content-calendar-generator.vercel.app',
    title: 'Content Calendar Generator - AI-Powered Content Management',
    description: 'Streamline your content creation with AI-powered content calendar management.',
    siteName: 'Content Calendar Generator',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Content Calendar Generator',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Content Calendar Generator - AI-Powered Content Management',
    description: 'Streamline your content creation with AI-powered content calendar management.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'var(--background)',
                color: 'var(--foreground)',
                border: '1px solid var(--border)',
              },
              success: {
                iconTheme: {
                  primary: 'var(--success-500)',
                  secondary: 'var(--background)',
                },
              },
              error: {
                iconTheme: {
                  primary: 'var(--error-500)',
                  secondary: 'var(--background)',
                },
              },
            }}
          />
        </Providers>
      </body>
    </html>
  )
} 