'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTheme } from 'next-themes'
import { 
  Calendar, 
  Brain, 
  Users, 
  FileText, 
  Zap, 
  Shield, 
  ArrowRight,
  Check,
  Star,
  Play
} from 'lucide-react'
import { AuthForm } from './auth-form'
import { cn } from '@/utils'

export function LandingPage() {
  const [showAuth, setShowAuth] = useState(false)
  const { theme } = useTheme()

  const features = [
    {
      icon: Brain,
      title: 'AI-Powered Content Generation',
      description: 'Generate engaging content ideas and posts using advanced AI models with brand guidelines enforcement.'
    },
    {
      icon: Calendar,
      title: 'Smart Content Calendar',
      description: 'Plan and schedule content across multiple platforms with drag-and-drop calendar interface.'
    },
    {
      icon: Users,
      title: 'Team Collaboration',
      description: 'Work together with role-based access control and real-time collaboration features.'
    },
    {
      icon: FileText,
      title: 'Knowledge Management',
      description: 'Upload and organize brand guidelines, briefs, and reference materials for AI context.'
    },
    {
      icon: Zap,
      title: 'Integrations',
      description: 'Connect with Google Sheets, Notion, Slack, and other tools for seamless workflow.'
    },
    {
      icon: Shield,
      title: 'Enterprise Security',
      description: 'Bank-level security with Supabase authentication and encrypted data storage.'
    }
  ]

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Marketing Director',
      company: 'TechCorp',
      content: 'This tool has revolutionized our content planning. The AI suggestions are spot-on!',
      rating: 5
    },
    {
      name: 'Mike Chen',
      role: 'Social Media Manager',
      company: 'StartupXYZ',
      content: 'The calendar interface is intuitive and the team collaboration features are game-changing.',
      rating: 5
    },
    {
      name: 'Emily Rodriguez',
      role: 'Content Creator',
      company: 'Creative Agency',
      content: 'Love how it enforces brand guidelines while generating creative content ideas.',
      rating: 5
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Navigation */}
      <nav className="container-responsive py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Calendar className="w-8 h-8 text-primary-600" />
            <span className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
              Content Calendar
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowAuth(true)}
              className="btn btn-primary"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container-responsive py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-4xl mx-auto"
        >
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-gray-900 via-primary-600 to-purple-600 bg-clip-text text-transparent dark:from-white dark:via-primary-400 dark:to-purple-400">
            AI-Powered Content
            <br />
            Calendar Generator
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
            Streamline your content creation with intelligent AI assistance, 
            team collaboration, and seamless multi-platform scheduling.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => setShowAuth(true)}
              className="btn btn-primary btn-lg group"
            >
              Start Free Trial
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="btn btn-outline btn-lg group">
              <Play className="mr-2 w-5 h-5" />
              Watch Demo
            </button>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="container-responsive py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold mb-4">
            Everything you need for content success
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Powerful features designed to streamline your content workflow
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="card p-6 hover:shadow-lg transition-all duration-300 group"
            >
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary-200 dark:group-hover:bg-primary-800 transition-colors">
                <feature.icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-600 dark:text-gray-300">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="container-responsive py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold mb-4">
            Loved by content creators worldwide
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            See what our users have to say about their experience
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="card p-6"
            >
              <div className="flex mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
              </div>
              <p className="text-gray-600 dark:text-gray-300 mb-4 italic">
                "{testimonial.content}"
              </p>
              <div>
                <p className="font-semibold">{testimonial.name}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {testimonial.role} at {testimonial.company}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container-responsive py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <div className="card p-12 max-w-3xl mx-auto bg-gradient-to-r from-primary-50 to-purple-50 dark:from-primary-900/20 dark:to-purple-900/20">
            <h2 className="text-4xl font-bold mb-4">
              Ready to transform your content strategy?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
              Join thousands of content creators who are already using our platform
            </p>
            <button
              onClick={() => setShowAuth(true)}
              className="btn btn-primary btn-lg"
            >
              Get Started Free
            </button>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="container-responsive py-12 border-t border-gray-200 dark:border-gray-700">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <Calendar className="w-6 h-6 text-primary-600" />
            <span className="text-xl font-bold">Content Calendar</span>
          </div>
          <div className="flex space-x-6 text-sm text-gray-600 dark:text-gray-300">
            <a href="#" className="hover:text-primary-600 transition-colors">Privacy</a>
            <a href="#" className="hover:text-primary-600 transition-colors">Terms</a>
            <a href="#" className="hover:text-primary-600 transition-colors">Support</a>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      {showAuth && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md"
          >
            <AuthForm onClose={() => setShowAuth(false)} />
          </motion.div>
        </div>
      )}
    </div>
  )
} 