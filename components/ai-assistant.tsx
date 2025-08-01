'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { 
  Brain, 
  Send, 
  Sparkles, 
  FileText, 
  Hash, 
  Clock,
  Copy,
  RefreshCw,
  Lightbulb,
  MessageSquare,
  Zap
} from 'lucide-react'
import { aiService } from '@/lib/ai'
import { getKnowledgeFiles, getProject } from '@/lib/supabase'
import { AIResponse } from '@/types'
import { formatDate } from '@/utils'
import toast from 'react-hot-toast'

interface AIAssistantProps {
  projectId: string | null
}

type AITask = 'generate_content' | 'generate_ideas' | 'analyze_compliance' | 'generate_hashtags' | 'suggest_times'

export function AIAssistant({ projectId }: AIAssistantProps) {
  const queryClient = useQueryClient()
  const [activeTask, setActiveTask] = useState<AITask>('generate_content')
  const [prompt, setPrompt] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [selectedFile, setSelectedFile] = useState<string | null>(null)

  const { data: projectResponse } = useQuery(
    ['project', projectId],
    async () => {
      const response = await getProject(projectId || '')
      return response
    },
    { enabled: !!projectId }
  )

  const { data: knowledgeFilesResponse } = useQuery(
    ['knowledge-files', projectId],
    async () => {
      const response = await getKnowledgeFiles(projectId || '')
      return response
    },
    { enabled: !!projectId }
  )

  const project = projectResponse?.data
  const knowledgeFiles = knowledgeFilesResponse?.data || []

  const generateAIMutation = useMutation(
    async (data: { task: AITask; prompt: string; context?: string }) => {
      setIsGenerating(true)
      try {
        let response: string | string[]
        
        switch (data.task) {
          case 'generate_content':
            response = await aiService.generateContentSuggestion(
              data.prompt,
              project?.brand_guidelines,
              data.context
            )
            break
          case 'generate_ideas':
            response = await aiService.generateContentIdeas(
              data.prompt,
              5,
              project?.brand_guidelines
            )
            break
          case 'analyze_compliance':
            const complianceResult = await aiService.analyzeBrandCompliance(
              data.prompt,
              project?.brand_guidelines || {}
            )
            response = `Compliance Score: ${complianceResult.score}\nCompliant: ${complianceResult.compliant}\nSuggestions: ${complianceResult.suggestions.join(', ')}\nIssues: ${complianceResult.issues.join(', ')}`
            break
          case 'generate_hashtags':
            response = await aiService.generateHashtags(data.prompt, 'Instagram')
            break
          case 'suggest_times':
            response = await aiService.suggestOptimalPostingTime(
              'Instagram',
              ['young professionals', 'creatives']
            )
            break
          default:
            response = 'Task not supported'
        }
        
        return {
          task: data.task,
          prompt: data.prompt,
          response: Array.isArray(response) ? response.join('\n') : response,
          timestamp: new Date().toISOString(),
        }
      } finally {
        setIsGenerating(false)
      }
    },
    {
      onSuccess: (data) => {
        toast.success('AI response generated successfully!')
        // You could save this to the database here
      },
      onError: () => {
        toast.error('Failed to generate AI response')
      },
    }
  )

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a prompt')
      return
    }

    let context = ''
    if (selectedFile && knowledgeFiles) {
      const file = knowledgeFiles.find((f: any) => f.id === selectedFile)
      if (file?.metadata?.extracted_text) {
        context = file.metadata.extracted_text
      }
    }

    generateAIMutation.mutate({
      task: activeTask,
      prompt,
      context,
    })
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard!')
  }

  const tasks = [
    {
      id: 'generate_content' as AITask,
      title: 'Generate Content',
      description: 'Create engaging content based on your prompt',
      icon: FileText,
    },
    {
      id: 'generate_ideas' as AITask,
      title: 'Content Ideas',
      description: 'Get creative content ideas and suggestions',
      icon: Lightbulb,
    },
    {
      id: 'analyze_compliance' as AITask,
      title: 'Brand Compliance',
      description: 'Analyze content for brand guideline compliance',
      icon: Sparkles,
    },
    {
      id: 'generate_hashtags' as AITask,
      title: 'Hashtag Generator',
      description: 'Generate relevant hashtags for your content',
      icon: Hash,
    },
    {
      id: 'suggest_times' as AITask,
      title: 'Posting Times',
      description: 'Get optimal posting time suggestions',
      icon: Clock,
    },
  ]

  if (!projectId) {
    return (
      <div className="text-center py-12">
        <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
          Select a Project
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Choose a project to access AI features
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            AI Assistant
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Generate content, analyze compliance, and get creative suggestions
          </p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Zap className="w-4 h-4" />
          <span>Powered by AI</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Task Selection */}
        <div className="lg:col-span-1">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">AI Tasks</h3>
              <p className="card-description">Choose what you'd like to accomplish</p>
            </div>
            <div className="card-content space-y-2">
              {tasks.map((task) => {
                const Icon = task.icon
                return (
                  <button
                    key={task.id}
                    onClick={() => setActiveTask(task.id)}
                    className={`w-full flex items-start space-x-3 p-3 rounded-lg text-left transition-colors ${
                      activeTask === task.id
                        ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <Icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-medium">{task.title}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        {task.description}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Knowledge Files */}
          {knowledgeFiles && knowledgeFiles.length > 0 && (
            <div className="card mt-6">
              <div className="card-header">
                <h3 className="card-title">Knowledge Base</h3>
                <p className="card-description">Use uploaded files as context</p>
              </div>
              <div className="card-content">
                <select
                  value={selectedFile || ''}
                  onChange={(e) => setSelectedFile(e.target.value || null)}
                  className="input"
                >
                  <option value="">No file selected</option>
                  {knowledgeFiles.map((file: any) => (
                    <option key={file.id} value={file.id}>
                      {file.name}
                    </option>
                  ))}
                </select>
                {selectedFile && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                    File will be used as context for AI generation
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* AI Interface */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">
                {tasks.find(t => t.id === activeTask)?.title}
              </h3>
              <p className="card-description">
                {tasks.find(t => t.id === activeTask)?.description}
              </p>
            </div>
            <div className="card-content space-y-4">
              {/* Prompt Input */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  {activeTask === 'analyze_compliance' ? 'Content to Analyze' : 'Prompt'}
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="textarea"
                  placeholder={
                    activeTask === 'generate_content'
                      ? 'Describe the content you want to create...'
                      : activeTask === 'generate_ideas'
                      ? 'Enter a theme or topic for content ideas...'
                      : activeTask === 'analyze_compliance'
                      ? 'Paste the content you want to analyze...'
                      : activeTask === 'generate_hashtags'
                      ? 'Enter your content to generate hashtags...'
                      : 'Enter your prompt...'
                  }
                  rows={4}
                />
              </div>

              {/* Generate Button */}
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className="btn btn-primary w-full"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Brain className="w-4 h-4 mr-2" />
                    Generate
                  </>
                )}
              </button>

              {/* AI Response */}
              {generateAIMutation.data && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">AI Response</h4>
                    <button
                      onClick={() => copyToClipboard(generateAIMutation.data.response)}
                      className="btn btn-outline btn-sm"
                    >
                      <Copy className="w-4 h-4 mr-1" />
                      Copy
                    </button>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                    <div className="whitespace-pre-wrap text-sm">
                      {generateAIMutation.data.response}
                    </div>
                  </div>
                  <div className="text-xs text-gray-500">
                    Generated at {formatDate(generateAIMutation.data.timestamp)}
                  </div>
                </motion.div>
              )}

              {/* Error State */}
              {generateAIMutation.error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                  <p className="text-red-600 dark:text-red-400">
                    Failed to generate response. Please try again.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Brand Guidelines Info */}
          {project?.brand_guidelines && (
            <div className="card mt-6">
              <div className="card-header">
                <h3 className="card-title">Brand Guidelines</h3>
                <p className="card-description">AI will follow these guidelines</p>
              </div>
              <div className="card-content">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  {project.brand_guidelines.tone_of_voice && (
                    <div>
                      <span className="font-medium">Tone:</span>
                      <span className="ml-2">{project.brand_guidelines.tone_of_voice}</span>
                    </div>
                  )}
                  {project.brand_guidelines.word_restrictions?.length > 0 && (
                    <div>
                      <span className="font-medium">Restricted Words:</span>
                      <span className="ml-2">{project.brand_guidelines.word_restrictions.join(', ')}</span>
                    </div>
                  )}
                  {project.brand_guidelines.hashtag_guidelines?.length > 0 && (
                    <div>
                      <span className="font-medium">Hashtag Guidelines:</span>
                      <span className="ml-2">{project.brand_guidelines.hashtag_guidelines.join(', ')}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
} 