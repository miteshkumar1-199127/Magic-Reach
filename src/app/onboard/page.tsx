'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

export default function OnboardPage() {
  const { data: session, status } = useSession()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [businessData, setBusinessData] = useState({
    name: '',
    industry: '',
    description: '',
    website: '',
    socialGoals: [] as string[],
    targetAudience: '',
    contentTypes: [] as string[],
    businessSize: '',
    currentSocialPresence: [] as string[],
    mainChallenges: [] as string[],
    budgetRange: '',
    timeCommitment: '',
    catalogueItems: [] as Array<{
      name: string;
      description: string;
      category: string;
      price?: number;
      imageUrl?: string;
    }>
  })
  const router = useRouter()

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    }
  }, [status, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mx-auto"></div>
          <p className="mt-6 text-gray-600 text-lg">Preparing your experience...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  const industries = [
    { value: 'Restaurant/Food Service', icon: '🍽️', description: 'Restaurants, cafes, food delivery' },
    { value: 'Retail/E-commerce', icon: '🛍️', description: 'Online stores, boutiques, marketplaces' },
    { value: 'Health & Wellness', icon: '🏥', description: 'Healthcare, fitness, mental health' },
    { value: 'Professional Services', icon: '💼', description: 'Consulting, legal, accounting' },
    { value: 'Beauty & Personal Care', icon: '💄', description: 'Salons, spas, cosmetics' },
    { value: 'Fitness & Sports', icon: '🏋️', description: 'Gyms, personal training, sports' },
    { value: 'Technology', icon: '💻', description: 'Software, IT services, startups' },
    { value: 'Real Estate', icon: '🏠', description: 'Property sales, rentals, management' },
    { value: 'Education', icon: '📚', description: 'Schools, tutoring, online courses' },
    { value: 'Other', icon: '🌟', description: 'Tell us about your unique business' }
  ]

  const socialGoals = [
    { value: 'Increase brand awareness', icon: '📢', color: 'bg-blue-100 text-blue-800' },
    { value: 'Drive website traffic', icon: '🌐', color: 'bg-green-100 text-green-800' },
    { value: 'Generate leads', icon: '🎯', color: 'bg-purple-100 text-purple-800' },
    { value: 'Boost sales', icon: '💰', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'Build community', icon: '👥', color: 'bg-pink-100 text-pink-800' },
    { value: 'Customer support', icon: '🤝', color: 'bg-indigo-100 text-indigo-800' }
  ]

  const contentTypes = [
    { value: 'Product photos', icon: '📸', description: 'Showcase your products beautifully' },
    { value: 'Behind-the-scenes', icon: '🎬', description: 'Show your business personality' },
    { value: 'Educational content', icon: '🎓', description: 'Share knowledge and expertise' },
    { value: 'Customer testimonials', icon: '⭐', description: 'Build trust with social proof' },
    { value: 'Promotional offers', icon: '🏷️', description: 'Drive sales with special deals' },
    { value: 'Industry news', icon: '📰', description: 'Stay relevant with trending topics' }
  ]

  const businessSizes = [
    { value: 'Solo entrepreneur', icon: '👤', description: 'Just getting started' },
    { value: 'Small team (2-10)', icon: '👥', description: 'Growing business' },
    { value: 'Medium business (11-50)', icon: '🏢', description: 'Established company' },
    { value: 'Large enterprise (50+)', icon: '🏭', description: 'Enterprise level' }
  ]

  const socialPlatforms = [
    { value: 'Facebook', icon: '📘', color: 'bg-blue-600' },
    { value: 'Instagram', icon: '📷', color: 'bg-pink-600' },
    { value: 'Twitter/X', icon: '🐦', color: 'bg-black' },
    { value: 'LinkedIn', icon: '💼', color: 'bg-blue-700' },
    { value: 'TikTok', icon: '🎵', color: 'bg-black' },
    { value: 'YouTube', icon: '📺', color: 'bg-red-600' },
    { value: 'WhatsApp Business', icon: '💬', color: 'bg-green-600' },
    { value: 'None yet', icon: '🚀', color: 'bg-gray-600' }
  ]

  const challenges = [
    { value: 'Creating engaging content', icon: '✍️', description: 'Struggling with content ideas' },
    { value: 'Consistent posting', icon: '📅', description: 'Hard to maintain regular schedule' },
    { value: 'Growing followers', icon: '📈', description: 'Need to expand reach' },
    { value: 'Measuring ROI', icon: '📊', description: 'Tracking social media success' },
    { value: 'Time management', icon: '⏰', description: 'Social media takes too much time' },
    { value: 'Platform knowledge', icon: '🤔', description: 'Learning different platforms' }
  ]

  const budgetRanges = [
    { value: 'Just starting ($0-100/month)', icon: '🌱', description: 'Bootstrap budget' },
    { value: 'Growing ($100-500/month)', icon: '📈', description: 'Ready to invest' },
    { value: 'Established ($500-2000/month)', icon: '💼', description: 'Serious about growth' },
    { value: 'Enterprise ($2000+/month)', icon: '🏢', description: 'Scale-focused budget' }
  ]

  const timeCommitments = [
    { value: '1-2 hours/week', icon: '⏱️', description: 'Minimal time available' },
    { value: '3-5 hours/week', icon: '⏰', description: 'Moderate involvement' },
    { value: '6-10 hours/week', icon: '🕐', description: 'Dedicated time blocks' },
    { value: '10+ hours/week', icon: '⏳', description: 'High priority focus' }
  ]

  const handleInputChange = (field: string, value: string) => {
    setBusinessData(prev => ({ ...prev, [field]: value }))
  }

  const handleArrayToggle = (field: string, value: string) => {
    setBusinessData(prev => {
      const currentArray = prev[field as keyof typeof prev] as string[]
      return {
        ...prev,
        [field]: currentArray.includes(value)
          ? currentArray.filter(item => item !== value)
          : [...currentArray, value]
      }
    })
  }

  const addCatalogueItem = () => {
    setBusinessData(prev => ({
      ...prev,
      catalogueItems: [...prev.catalogueItems, { name: '', description: '', category: '' }]
    }))
  }

  const updateCatalogueItem = (index: number, field: string, value: string | number) => {
    setBusinessData(prev => ({
      ...prev,
      catalogueItems: prev.catalogueItems.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }))
  }

  const removeCatalogueItem = (index: number) => {
    setBusinessData(prev => ({
      ...prev,
      catalogueItems: prev.catalogueItems.filter((_, i) => i !== index)
    }))
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5MB')
      return
    }

    try {
      const reader = new FileReader()
      reader.onload = (event) => {
        const imageUrl = event.target?.result as string
        updateCatalogueItem(index, 'imageUrl', imageUrl)
      }
      reader.onerror = () => {
        alert('Error reading image file')
      }
      reader.readAsDataURL(file)
    } catch (error) {
      console.error('Error uploading image:', error)
      alert('Error uploading image')
    }
  }

  const handleNext = () => {
    if (step < 7) {
      setStep(step + 1)
    } else {
      handleComplete()
    }
  }

  const handleComplete = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/business', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...businessData,
          userId: session?.user?.id
        })
      })

      if (!response.ok) {
        throw new Error('Failed to create business profile')
      }

      const result = await response.json()
      
      localStorage.setItem('businessId', result.business.id)
      localStorage.setItem('businessData', JSON.stringify(result.business))
      
      router.push('/dashboard')
    } catch (error) {
      console.error('Onboarding error:', error)
      alert('Failed to complete onboarding. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const isStepValid = () => {
    switch (step) {
      case 1: return businessData.name && businessData.industry
      case 2: return businessData.description && businessData.targetAudience
      case 3: return businessData.socialGoals.length > 0
      case 4: return businessData.contentTypes.length > 0
      case 5: return businessData.businessSize && businessData.currentSocialPresence.length > 0
      case 6: return businessData.mainChallenges.length > 0 && businessData.budgetRange && businessData.timeCommitment
      default: return true
    }
  }

  const totalSteps = 7

  return (
    <div className="min-h-screen bg-gray-50">
      {step === 0 && (
        <div className="px-4 py-6 sm:px-0">
          <div className="max-w-6xl mx-auto">
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="relative bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 p-12 text-white text-center">
                <div className="absolute inset-0 bg-black/10"></div>
                <div className="relative z-10">
                  <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
                    <img src="/smblogo.png" alt="MagicReach" className="w-16 h-16 rounded-xl" />
                  </div>
                  <h1 className="text-4xl md:text-5xl font-bold mb-4">Welcome to MagicReach! 🚀</h1>
                  <p className="text-xl md:text-2xl mb-6 opacity-90">
                    Let's create your personalized social media strategy in just 5 minutes
                  </p>
                  <div className="flex flex-wrap justify-center gap-4 text-sm">
                    <div className="flex items-center bg-white/20 rounded-full px-4 py-2 backdrop-blur-sm">
                      <span className="mr-2">✨</span>
                      AI-Powered Content
                    </div>
                    <div className="flex items-center bg-white/20 rounded-full px-4 py-2 backdrop-blur-sm">
                      <span className="mr-2">📈</span>
                      Smart Analytics
                    </div>
                    <div className="flex items-center bg-white/20 rounded-full px-4 py-2 backdrop-blur-sm">
                      <span className="mr-2">⏰</span>
                      Auto Scheduling
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="p-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">🎯</span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Personalized Strategy</h3>
                    <p className="text-gray-600">We'll create a custom social media plan based on your business goals</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">🤖</span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">AI Content Creation</h3>
                    <p className="text-gray-600">Generate engaging posts tailored to your industry and audience</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">📊</span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Growth Insights</h3>
                    <p className="text-gray-600">Track your performance and optimize your social media presence</p>
                  </div>
                </div>
                
                <div className="text-center">
                  <Button
                    onClick={() => setStep(1)}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-12 py-4 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                  >
                    Start Your Journey 🚀
                  </Button>
                  <p className="text-gray-500 text-sm mt-4">Takes only 5 minutes • No credit card required</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {step > 0 && (
        <div className="px-4 py-6 sm:px-0">
          <div className="max-w-6xl mx-auto">
            <div className="bg-white rounded-lg shadow p-8">
              <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-gray-600">Step {step} of {totalSteps}</span>
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-medium">
                      {Math.round((step / totalSteps) * 100)}% Complete
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">
                    ⏱️ ~{totalSteps - step + 1} min remaining
                  </div>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-blue-600 to-purple-600 h-3 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${(step / totalSteps) * 100}%` }}
                  ></div>
                </div>
                
                <div className="flex justify-between mt-2">
                  {Array.from({ length: totalSteps }, (_, i) => (
                    <div
                      key={i}
                      className={`w-3 h-3 rounded-full transition-all duration-300 ${
                        i < step ? 'bg-blue-600' : i === step ? 'bg-blue-400' : 'bg-gray-300'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {step === 1 && (
                <div className="space-y-8">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl text-white">🏢</span>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Tell us about your business</h2>
                    <p className="text-gray-600 text-lg">Let's start with the basics so we can personalize your experience</p>
                  </div>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        What's your business name? *
                      </label>
                      <input
                        type="text"
                        value={businessData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                        placeholder="Enter your business name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        Which industry best describes your business? *
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {industries.map(industry => (
                          <label
                            key={industry.value}
                            className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-md ${
                              businessData.industry === industry.value
                                ? 'border-blue-500 bg-blue-50 shadow-md'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <input
                              type="radio"
                              name="industry"
                              value={industry.value}
                              checked={businessData.industry === industry.value}
                              onChange={(e) => handleInputChange('industry', e.target.value)}
                              className="sr-only"
                            />
                            <div className="flex items-center space-x-3 w-full">
                              <span className="text-2xl">{industry.icon}</span>
                              <div>
                                <div className="font-medium text-gray-900">{industry.value}</div>
                                <div className="text-sm text-gray-500">{industry.description}</div>
                              </div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        Website (Optional)
                      </label>
                      <input
                        type="url"
                        value={businessData.website}
                        onChange={(e) => handleInputChange('website', e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                        placeholder="https://your-website.com"
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-8">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl text-white">📝</span>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Help us understand your business better</h2>
                    <p className="text-gray-600 text-lg">This information helps our AI create more relevant content for you</p>
                  </div>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        Describe your business and what makes it unique *
                      </label>
                      <textarea
                        value={businessData.description}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        rows={4}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg resize-none"
                        placeholder="Tell us about your products/services, your mission, and what sets you apart from competitors..."
                      />
                      <div className="text-sm text-gray-500 mt-2">
                        💡 Tip: The more specific you are, the better our AI can create targeted content
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        Who is your target audience? *
                      </label>
                      <textarea
                        value={businessData.targetAudience}
                        onChange={(e) => handleInputChange('targetAudience', e.target.value)}
                        rows={3}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg resize-none"
                        placeholder="Describe your ideal customers: age range, interests, demographics, pain points, etc."
                      />
                      <div className="text-sm text-gray-500 mt-2">
                        🎯 Example: "Working professionals aged 25-40 who value convenience and quality"
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-8">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl text-white">🎯</span>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">What are your social media goals?</h2>
                    <p className="text-gray-600 text-lg">Select all that apply - we'll tailor your strategy accordingly</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {socialGoals.map(goal => (
                      <label
                        key={goal.value}
                        className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-md ${
                          businessData.socialGoals.includes(goal.value)
                            ? 'border-blue-500 bg-blue-50 shadow-md'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={businessData.socialGoals.includes(goal.value)}
                          onChange={() => handleArrayToggle('socialGoals', goal.value)}
                          className="sr-only"
                        />
                        <div className="flex items-center space-x-3 w-full">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${goal.color}`}>
                            <span className="text-lg">{goal.icon}</span>
                          </div>
                          <span className="font-medium text-gray-900">{goal.value}</span>
                        </div>
                        {businessData.socialGoals.includes(goal.value) && (
                          <div className="text-blue-600">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                        )}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-8">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl text-white">📸</span>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">What type of content interests you?</h2>
                    <p className="text-gray-600 text-lg">Choose the content types that align with your brand and goals</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {contentTypes.map(type => (
                      <label
                        key={type.value}
                        className={`flex items-start p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-md ${
                          businessData.contentTypes.includes(type.value)
                            ? 'border-blue-500 bg-blue-50 shadow-md'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={businessData.contentTypes.includes(type.value)}
                          onChange={() => handleArrayToggle('contentTypes', type.value)}
                          className="sr-only"
                        />
                        <div className="flex items-start space-x-3 w-full">
                          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                            <span className="text-lg">{type.icon}</span>
                          </div>
                          <div className="flex-1">
                            <div className="font-medium text-gray-900 mb-1">{type.value}</div>
                            <div className="text-sm text-gray-500">{type.description}</div>
                          </div>
                        </div>
                        {businessData.contentTypes.includes(type.value) && (
                          <div className="text-blue-600 mt-1">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                        )}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-8">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl text-white">📊</span>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Tell us about your business size and current presence</h2>
                    <p className="text-gray-600 text-lg">This helps us recommend the right features and strategies</p>
                  </div>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        What's your business size? *
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {businessSizes.map(size => (
                          <label
                            key={size.value}
                            className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-md ${
                              businessData.businessSize === size.value
                                ? 'border-blue-500 bg-blue-50 shadow-md'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <input
                              type="radio"
                              name="businessSize"
                              value={size.value}
                              checked={businessData.businessSize === size.value}
                              onChange={(e) => handleInputChange('businessSize', e.target.value)}
                              className="sr-only"
                            />
                            <div className="flex items-center space-x-3 w-full">
                              <span className="text-2xl">{size.icon}</span>
                              <div>
                                <div className="font-medium text-gray-900">{size.value}</div>
                                <div className="text-sm text-gray-500">{size.description}</div>
                              </div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        Which social media platforms are you currently using? *
                      </label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {socialPlatforms.map(platform => (
                          <label
                            key={platform.value}
                            className={`flex flex-col items-center p-3 border-2 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-md ${
                              businessData.currentSocialPresence.includes(platform.value)
                                ? 'border-blue-500 bg-blue-50 shadow-md'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={businessData.currentSocialPresence.includes(platform.value)}
                              onChange={() => handleArrayToggle('currentSocialPresence', platform.value)}
                              className="sr-only"
                            />
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white mb-2 ${platform.color}`}>
                              <span className="text-sm">{platform.icon}</span>
                            </div>
                            <span className="text-xs font-medium text-gray-900 text-center">{platform.value}</span>
                            {businessData.currentSocialPresence.includes(platform.value) && (
                              <div className="text-blue-600 mt-1">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {step === 6 && (
                <div className="space-y-8">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl text-white">🎯</span>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Help us understand your needs better</h2>
                    <p className="text-gray-600 text-lg">This helps us prioritize the right features for you</p>
                  </div>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        What are your main social media challenges? *
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {challenges.map(challenge => (
                          <label
                            key={challenge.value}
                            className={`flex items-start p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-md ${
                              businessData.mainChallenges.includes(challenge.value)
                                ? 'border-blue-500 bg-blue-50 shadow-md'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={businessData.mainChallenges.includes(challenge.value)}
                              onChange={() => handleArrayToggle('mainChallenges', challenge.value)}
                              className="sr-only"
                            />
                            <div className="flex items-start space-x-3 w-full">
                              <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                                <span className="text-lg">{challenge.icon}</span>
                              </div>
                              <div className="flex-1">
                                <div className="font-medium text-gray-900 mb-1">{challenge.value}</div>
                                <div className="text-sm text-gray-500">{challenge.description}</div>
                              </div>
                            </div>
                            {businessData.mainChallenges.includes(challenge.value) && (
                              <div className="text-blue-600 mt-1">
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        What's your monthly social media budget? *
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {budgetRanges.map(budget => (
                          <label
                            key={budget.value}
                            className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-md ${
                              businessData.budgetRange === budget.value
                                ? 'border-blue-500 bg-blue-50 shadow-md'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <input
                              type="radio"
                              name="budgetRange"
                              value={budget.value}
                              checked={businessData.budgetRange === budget.value}
                              onChange={(e) => handleInputChange('budgetRange', e.target.value)}
                              className="sr-only"
                            />
                            <div className="flex items-center space-x-3 w-full">
                              <span className="text-2xl">{budget.icon}</span>
                              <div>
                                <div className="font-medium text-gray-900">{budget.value}</div>
                                <div className="text-sm text-gray-500">{budget.description}</div>
                              </div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        How much time can you dedicate to social media weekly? *
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {timeCommitments.map(time => (
                          <label
                            key={time.value}
                            className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-md ${
                              businessData.timeCommitment === time.value
                                ? 'border-blue-500 bg-blue-50 shadow-md'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <input
                              type="radio"
                              name="timeCommitment"
                              value={time.value}
                              checked={businessData.timeCommitment === time.value}
                              onChange={(e) => handleInputChange('timeCommitment', e.target.value)}
                              className="sr-only"
                            />
                            <div className="flex items-center space-x-3 w-full">
                              <span className="text-2xl">{time.icon}</span>
                              <div>
                                <div className="font-medium text-gray-900">{time.value}</div>
                                <div className="text-sm text-gray-500">{time.description}</div>
                              </div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {step === 7 && (
                <div className="space-y-8">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl text-white">🛍️</span>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">🚀 Supercharge Your Content with Your Catalogue!</h2>
                    <p className="text-gray-600 text-lg mb-4">Adding your products/services helps our AI create personalized, engaging content that showcases what makes your business unique.</p>
                    
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 mb-8">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">✨ Why Add Your Catalogue?</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="flex items-start space-x-2">
                          <span className="text-green-500 font-bold">✓</span>
                          <span className="text-gray-700">Get content ideas featuring your specific products</span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="text-green-500 font-bold">✓</span>
                          <span className="text-gray-700">AI-generated posts that highlight your offerings</span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="text-green-500 font-bold">✓</span>
                          <span className="text-gray-700">Seasonal promotions and special offers</span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="text-green-500 font-bold">✓</span>
                          <span className="text-gray-700">Better targeting for your audience</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    {businessData.catalogueItems.map((item, index) => (
                      <div key={index} className="p-6 border-2 border-gray-200 rounded-xl bg-gray-50">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Product/Service Name *
                            </label>
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) => updateCatalogueItem(index, 'name', e.target.value)}
                              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="e.g., Margherita Pizza, Web Design Service"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Category
                            </label>
                            <input
                              type="text"
                              value={item.category}
                              onChange={(e) => updateCatalogueItem(index, 'category', e.target.value)}
                              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="e.g., Food, Service, Product"
                            />
                          </div>
                        </div>
                        <div className="mt-4">
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Description
                          </label>
                          <textarea
                            value={item.description}
                            onChange={(e) => updateCatalogueItem(index, 'description', e.target.value)}
                            rows={3}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                            placeholder="Brief description of your product/service..."
                          />
                        </div>
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Price (Optional)
                            </label>
                            <input
                              type="number"
                              value={item.price || ''}
                              onChange={(e) => {
                                const value = e.target.value
                                updateCatalogueItem(index, 'price', value ? parseFloat(value) : '')
                              }}
                              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="0.00"
                              step="0.01"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Product Image (Optional)
                            </label>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleImageUpload(e, index)}
                              className="w-full px-3 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent file:mr-4 file:py-1 file:px-2 file:rounded file:border-0 file:text-sm file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                            />
                          </div>
                        </div>
                        
                        {item.imageUrl && (
                          <div className="mt-4">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Image Preview
                            </label>
                            <div className="relative inline-block">
                              <img
                                src={item.imageUrl}
                                alt="Product preview"
                                className="w-32 h-32 object-cover rounded-lg border border-gray-300"
                              />
                              <button
                                type="button"
                                onClick={() => updateCatalogueItem(index, 'imageUrl', '')}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600"
                              >
                                ×
                              </button>
                            </div>
                          </div>
                        )}
                        
                        <div className="mt-4 flex justify-end">
                          <Button
                            variant="outline"
                            onClick={() => removeCatalogueItem(index)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 hover:border-red-300"
                          >
                            Remove Item
                          </Button>
                        </div>
                      </div>
                    ))}
                    
                    <Button
                      variant="outline"
                      onClick={addCatalogueItem}
                      className="w-full border-dashed border-2 border-gray-300 hover:border-blue-500 hover:bg-blue-50 py-4 text-lg"
                    >
                      + Add Product/Service
                    </Button>
                    
                    {businessData.catalogueItems.length === 0 && (
                      <div className="text-center py-12 text-gray-500">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <span className="text-2xl">📦</span>
                        </div>
                        <p className="text-lg font-medium mb-2">No products/services added yet</p>
                        <p className="text-sm">Click "Add Product/Service" to get started, or skip this step to complete setup</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center mt-12 pt-8 border-t border-gray-200">
                <Button
                  variant="outline"
                  onClick={() => setStep(step - 1)}
                  disabled={step === 1}
                  className="px-8 py-3 text-lg"
                >
                  ← Previous
                </Button>
                
                <div className="text-center">
                  <div className="text-sm text-gray-500 mb-2">
                    {step === totalSteps ? 'Ready to launch!' : `${totalSteps - step} steps remaining`}
                  </div>
                </div>
                
                <Button
                  onClick={handleNext}
                  disabled={!isStepValid() || loading}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 px-8 py-3 text-lg font-semibold"
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      <span>Setting up...</span>
                    </div>
                  ) : step === totalSteps ? (
                    'Complete Setup 🎉'
                  ) : (
                    'Next →'
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
