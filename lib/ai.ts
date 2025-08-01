import axios from 'axios'

const HUGGING_FACE_API_KEY = process.env.HUGGING_FACE_API_KEY
const HUGGING_FACE_API_URL = 'https://api-inference.huggingface.co/models'

interface AIRequest {
  inputs: string
  parameters?: {
    max_length?: number
    temperature?: number
    top_p?: number
    do_sample?: boolean
    return_full_text?: boolean
  }
}

interface AIResponse {
  generated_text: string
  [key: string]: any
}

class AIService {
  private async makeRequest(model: string, data: AIRequest): Promise<AIResponse[]> {
    try {
      const response = await axios.post(
        `${HUGGING_FACE_API_URL}/${model}`,
        data,
        {
          headers: {
            'Authorization': `Bearer ${HUGGING_FACE_API_KEY}`,
            'Content-Type': 'application/json',
          },
          timeout: 30000, // 30 seconds timeout
        }
      )
      return response.data
    } catch (error) {
      console.error('AI API Error:', error)
      throw new Error('Failed to generate AI response')
    }
  }

  async generateContentSuggestion(
    prompt: string,
    brandGuidelines?: any,
    context?: string
  ): Promise<string> {
    const enhancedPrompt = this.buildPrompt(prompt, brandGuidelines, context)
    
    const response = await this.makeRequest('gpt2', {
      inputs: enhancedPrompt,
      parameters: {
        max_length: 200,
        temperature: 0.8,
        top_p: 0.9,
        do_sample: true,
        return_full_text: false,
      },
    })

    return response[0]?.generated_text || 'No content generated'
  }

  async generateSocialMediaPost(
    topic: string,
    platform: string,
    brandGuidelines?: any
  ): Promise<string> {
    const prompt = `Generate a ${platform} post about: ${topic}`
    return this.generateContentSuggestion(prompt, brandGuidelines)
  }

  async generateContentIdeas(
    theme: string,
    count: number = 5,
    brandGuidelines?: any
  ): Promise<string[]> {
    const prompt = `Generate ${count} content ideas about: ${theme}`
    const response = await this.generateContentSuggestion(prompt, brandGuidelines)
    
    // Split the response into individual ideas
    const ideas = response
      .split('\n')
      .filter(idea => idea.trim().length > 0)
      .slice(0, count)
    
    return ideas
  }

  async analyzeBrandCompliance(
    content: string,
    brandGuidelines: any
  ): Promise<{
    compliant: boolean
    score: number
    suggestions: string[]
    issues: string[]
  }> {
    const prompt = `Analyze this content for brand compliance: "${content}"`
    
    try {
      const response = await this.makeRequest('gpt2', {
        inputs: prompt,
        parameters: {
          max_length: 100,
          temperature: 0.3,
        },
      })

      // This is a simplified analysis - in a real implementation,
      // you'd want to use a more sophisticated model or custom logic
      const analysis = {
        compliant: true,
        score: 0.8,
        suggestions: ['Consider adding more brand-specific keywords'],
        issues: [],
      }

      // Check against brand guidelines
      if (brandGuidelines?.word_restrictions) {
        const restrictedWords = brandGuidelines.word_restrictions
        const foundRestricted = restrictedWords.filter((word: string) =>
          content.toLowerCase().includes(word.toLowerCase())
        )
        
        if (foundRestricted.length > 0) {
          analysis.compliant = false
          analysis.issues.push(`Contains restricted words: ${foundRestricted.join(', ')}`)
        }
      }

      return analysis
    } catch (error) {
      console.error('Brand compliance analysis failed:', error)
      return {
        compliant: true,
        score: 0.5,
        suggestions: ['Unable to analyze brand compliance'],
        issues: [],
      }
    }
  }

  async extractTextFromDocument(fileContent: string, fileType: string): Promise<string> {
    // For text-based files, return the content directly
    if (fileType === 'text/plain' || fileType.includes('text')) {
      return fileContent
    }

    // For other file types, you'd need to implement proper text extraction
    // This is a simplified version - in production, you'd use libraries like pdf-parse
    return fileContent
  }

  async summarizeDocument(content: string): Promise<string> {
    const prompt = `Summarize this document: ${content.substring(0, 1000)}...`
    
    try {
      const response = await this.makeRequest('gpt2', {
        inputs: prompt,
        parameters: {
          max_length: 150,
          temperature: 0.5,
        },
      })

      return response[0]?.generated_text || 'Unable to generate summary'
    } catch (error) {
      console.error('Document summarization failed:', error)
      return 'Unable to generate summary'
    }
  }

  async extractKeywords(content: string): Promise<string[]> {
    const prompt = `Extract key topics from this content: ${content.substring(0, 500)}...`
    
    try {
      const response = await this.makeRequest('gpt2', {
        inputs: prompt,
        parameters: {
          max_length: 100,
          temperature: 0.3,
        },
      })

      const keywords = response[0]?.generated_text
        ?.split(',')
        ?.map((k: string) => k.trim())
        ?.filter((k: string) => k.length > 0) || []

      return keywords.slice(0, 10) // Limit to 10 keywords
    } catch (error) {
      console.error('Keyword extraction failed:', error)
      return []
    }
  }

  private buildPrompt(prompt: string, brandGuidelines?: any, context?: string): string {
    let enhancedPrompt = prompt

    if (brandGuidelines) {
      enhancedPrompt += `\n\nBrand Guidelines:\n`
      if (brandGuidelines.tone_of_voice) {
        enhancedPrompt += `- Tone: ${brandGuidelines.tone_of_voice}\n`
      }
      if (brandGuidelines.word_restrictions?.length > 0) {
        enhancedPrompt += `- Avoid these words: ${brandGuidelines.word_restrictions.join(', ')}\n`
      }
      if (brandGuidelines.hashtag_guidelines?.length > 0) {
        enhancedPrompt += `- Hashtag guidelines: ${brandGuidelines.hashtag_guidelines.join(', ')}\n`
      }
    }

    if (context) {
      enhancedPrompt += `\nContext: ${context}\n`
    }

    return enhancedPrompt
  }

  async generateHashtags(content: string, platform: string): Promise<string[]> {
    const prompt = `Generate relevant hashtags for this ${platform} content: ${content}`
    
    try {
      const response = await this.makeRequest('gpt2', {
        inputs: prompt,
        parameters: {
          max_length: 50,
          temperature: 0.7,
        },
      })

      const hashtags = response[0]?.generated_text
        ?.match(/#\w+/g)
        ?.map((tag: string) => tag.toLowerCase()) || []

      return [...new Set(hashtags)].slice(0, 10) // Remove duplicates and limit to 10
    } catch (error) {
      console.error('Hashtag generation failed:', error)
      return []
    }
  }

  async suggestOptimalPostingTime(
    platform: string,
    targetAudience: string[]
  ): Promise<string[]> {
    const prompt = `Suggest optimal posting times for ${platform} targeting ${targetAudience.join(', ')}`
    
    try {
      const response = await this.makeRequest('gpt2', {
        inputs: prompt,
        parameters: {
          max_length: 100,
          temperature: 0.5,
        },
      })

      const suggestions = response[0]?.generated_text
        ?.split('\n')
        ?.filter((s: string) => s.trim().length > 0) || []

      return suggestions.slice(0, 5)
    } catch (error) {
      console.error('Posting time suggestions failed:', error)
      return ['9:00 AM', '12:00 PM', '5:00 PM', '7:00 PM'] // Fallback times
    }
  }
}

export const aiService = new AIService() 