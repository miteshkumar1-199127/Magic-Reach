'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'

interface PostIdea {
  title: string
  caption: string
  hashtags: string
}

interface PersonalizationInfo {
  personalized: boolean
  timeContext: {
    timeOfDay: string
    dayName: string
    monthName: string
  }
}

export default function IdeasPage() {
  const [selectedCategory, setSelectedCategory] = useState('')
  const [ideas, setIdeas] = useState<PostIdea[]>([])
  const [loading, setLoading] = useState(false)
  const [businessId, setBusinessId] = useState<string | null>(null)
  const [businessName, setBusinessName] = useState<string>('')
  const [personalizationInfo, setPersonalizationInfo] = useState<PersonalizationInfo | null>(null)

  const categories = [
    { id: 'restaurant', name: 'Restaurant', icon: '🍽️' },
    { id: 'retail', name: 'Retail', icon: '🛍️' },
    { id: 'services', name: 'Services', icon: '💼' },
    { id: 'fitness', name: 'Fitness', icon: '💪' },
    { id: 'beauty', name: 'Beauty', icon: '💄' },
    { id: 'technology', name: 'Technology', icon: '💻' }
  ]

  // Fetch business data on component mount
  useEffect(() => {
    const fetchBusinessData = async () => {
      try {
        // Try to get business ID from localStorage first
        const storedBusinessId = localStorage.getItem('businessId')
        const storedBusinessData = localStorage.getItem('businessData')
        
        if (storedBusinessId && storedBusinessData) {
          setBusinessId(storedBusinessId)
          const businessData = JSON.parse(storedBusinessData)
          setBusinessName(businessData.name || '')
          
          // Auto-select category based on business industry
          if (businessData.industry) {
            const industry = businessData.industry.toLowerCase()
            if (industry.includes('restaurant') || industry.includes('food')) {
              setSelectedCategory('restaurant')
            } else if (industry.includes('retail') || industry.includes('e-commerce')) {
              setSelectedCategory('retail')
            } else if (industry.includes('fitness') || industry.includes('sports')) {
              setSelectedCategory('fitness')
            } else if (industry.includes('beauty') || industry.includes('personal care')) {
              setSelectedCategory('beauty')
            } else if (industry.includes('technology')) {
              setSelectedCategory('technology')
            } else {
              setSelectedCategory('services')
            }
          }
        }
      } catch (error) {
        console.error('Error fetching business data:', error)
      }
    }

    fetchBusinessData()
  }, [])

  const generateIdeas = async () => {
    if (!selectedCategory) return

    setLoading(true)
    try {
      const requestBody: any = { category: selectedCategory }
      
      // Add business ID for personalization if available
      if (businessId) {
        requestBody.businessId = businessId
      }

      const response = await fetch('/api/ai/ideas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })

      const data = await response.json()

      if (response.ok) {
        setIdeas(data.ideas)
        setPersonalizationInfo({
          personalized: data.personalized || false,
          timeContext: data.timeContext || { timeOfDay: 'day', dayName: 'Today', monthName: 'This Month' }
        })
      } else {
        alert('Error generating ideas: ' + data.error)
      }
    } catch (error) {
      console.error('Error generating ideas:', error)
      alert('Error generating ideas. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const useIdea = (idea: PostIdea) => {
    // Store the idea in localStorage to pass to compose page
    localStorage.setItem('selectedIdea', JSON.stringify(idea))
    // Navigate to compose page
    window.location.href = '/dashboard/compose'
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">AI Content Ideas</h1>
          <p className="text-gray-600 mt-2">
            Get AI-powered post ideas tailored to your business category.
          </p>
          {businessName && (
            <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="text-blue-600">✨</div>
                <div>
                  <p className="text-sm font-medium text-blue-900">
                    Personalized for {businessName}
                  </p>
                  <p className="text-xs text-blue-700">
                    Ideas will be customized based on your business profile and catalogue
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Category Selection */}
        <div className="bg-white shadow rounded-lg p-6 mb-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Select Your Business Category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`p-4 rounded-lg border text-center transition-colors ${
                  selectedCategory === category.id
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                }`}
              >
                <div className="text-2xl mb-2">{category.icon}</div>
                <div className="text-sm font-medium">{category.name}</div>
              </button>
            ))}
          </div>
          
          <div className="mt-6">
            <Button
              onClick={generateIdeas}
              disabled={!selectedCategory || loading}
              className="w-full sm:w-auto"
            >
              {loading ? 'Generating Ideas...' : 'Generate AI Ideas'}
            </Button>
          </div>
        </div>

        {/* Generated Ideas */}
        {ideas.length > 0 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <h2 className="text-xl font-semibold text-gray-900">
                Generated Ideas for {categories.find(c => c.id === selectedCategory)?.name}
              </h2>
              
              {personalizationInfo && (
                <div className="flex items-center gap-4 text-sm">
                  {personalizationInfo.personalized ? (
                    <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-800 rounded-full">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="font-medium">Personalized</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 px-3 py-1 bg-gray-100 text-gray-600 rounded-full">
                      <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                      <span className="font-medium">Generic</span>
                    </div>
                  )}
                  
                  <div className="text-gray-500">
                    {personalizationInfo.timeContext.dayName} {personalizationInfo.timeContext.timeOfDay}
                  </div>
                </div>
              )}
            </div>
            
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {ideas.map((idea, index) => (
                <div key={index} className="bg-white shadow rounded-lg overflow-hidden">
                  <div className="p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-3">
                      {idea.title}
                    </h3>
                    <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                      {idea.caption}
                    </p>
                    <div className="mb-4">
                      <p className="text-xs font-medium text-gray-500 mb-2">Hashtags:</p>
                      <p className="text-xs text-blue-600 break-words">
                        {idea.hashtags}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => useIdea(idea)}
                        size="sm"
                        className="flex-1"
                      >
                        Use This Idea
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          navigator.clipboard.writeText(`${idea.title}\n\n${idea.caption}\n\n${idea.hashtags}`)
                          alert('Idea copied to clipboard!')
                        }}
                      >
                        Copy
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="text-center">
              <Button
                onClick={generateIdeas}
                variant="outline"
                disabled={loading}
              >
                {loading ? 'Generating...' : 'Generate More Ideas'}
              </Button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {ideas.length === 0 && !loading && (
          <div className="text-center py-12">
            <div className="bg-white shadow rounded-lg p-8 max-w-md mx-auto">
              <div className="text-4xl mb-4">🤖</div>
              <h2 className="text-xl font-medium text-gray-900 mb-4">AI-Powered Content Ideas</h2>
              <p className="text-gray-500 mb-6">
                Select your business category above and let our AI generate creative post ideas with captions and hashtags tailored to your industry.
              </p>
              <div className="text-sm text-gray-400">
                <p>✨ Instant idea generation</p>
                <p>📝 Ready-to-use captions</p>
                <p>#️⃣ Relevant hashtags included</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
