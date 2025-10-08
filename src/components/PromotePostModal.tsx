'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'

interface PromotePostModalProps {
  post: {
    id: string
    title: string
    caption: string
    platforms: string[]
  }
  businessId: string
  isOpen: boolean
  onClose: () => void
  onSuccess: (campaign: any) => void
}

export default function PromotePostModal({ 
  post, 
  businessId, 
  isOpen, 
  onClose, 
  onSuccess 
}: PromotePostModalProps) {
  // Safely parse platforms
  const parsedPlatforms = (() => {
    try {
      if (typeof post.platforms === 'string') {
        return JSON.parse(post.platforms)
      }
      return Array.isArray(post.platforms) ? post.platforms : ['facebook']
    } catch (error) {
      console.error('Error parsing platforms:', error)
      return ['facebook']
    }
  })()

  const [selectedPlatform, setSelectedPlatform] = useState(parsedPlatforms[0] || 'facebook')
  const [budget, setBudget] = useState(10)
  const [duration, setDuration] = useState(7)
  const [location, setLocation] = useState('')
  const [interests, setInterests] = useState<string[]>([])
  const [ageRange, setAgeRange] = useState('25-45')
  const [newInterest, setNewInterest] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [createdCampaign, setCreatedCampaign] = useState<any>(null)

  const budgetOptions = [5, 10, 20, 50, 100, 200]
  const durationOptions = [3, 7, 14, 30]
  const ageRangeOptions = ['18-24', '25-34', '35-44', '45-54', '55+', '18-65']

  const addInterest = () => {
    if (newInterest.trim() && !interests.includes(newInterest.trim())) {
      setInterests([...interests, newInterest.trim()])
      setNewInterest('')
    }
  }

  const removeInterest = (interest: string) => {
    setInterests(interests.filter(i => i !== interest))
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    
    try {
      const response = await fetch('/api/ads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          postId: post.id,
          businessId,
          platform: selectedPlatform,
          budget,
          duration,
          location: location || null,
          interests,
          ageRange
        })
      })

      const data = await response.json()

      if (data.success) {
        setCreatedCampaign(data.campaign)
        setShowConfirmation(true)
        onSuccess(data.campaign)
      } else {
        alert('Error creating campaign: ' + data.error)
      }
    } catch (error) {
      alert('Error creating campaign: ' + (error as Error).message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const getPlatformColor = (platform: string) => {
    const colors = {
      instagram: 'bg-pink-100 text-pink-800 border-pink-200',
      facebook: 'bg-blue-100 text-blue-800 border-blue-200',
      whatsapp: 'bg-green-100 text-green-800 border-green-200'
    }
    return colors[platform as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200'
  }

  const formatNumber = (num: number) => {
    return num.toLocaleString()
  }

  const estimatedReach = Math.floor(budget * duration * 100 * (selectedPlatform === 'instagram' ? 1.2 : selectedPlatform === 'whatsapp' ? 0.6 : 1.0))
  const estimatedClicks = Math.floor(estimatedReach * 0.02)
  const totalBudget = budget * duration

  if (!isOpen) return null

  if (showConfirmation && createdCampaign) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-md w-full p-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Campaign Active!</h2>
            <p className="text-gray-600 mb-6">Your ad campaign is now running and reaching your target audience.</p>
            
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-gray-900 mb-3">Campaign Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Platform:</span>
                  <span className={`px-2 py-1 rounded text-xs ${getPlatformColor(createdCampaign.platform)}`}>
                    {createdCampaign.platform}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Daily Budget:</span>
                  <span className="font-medium">${createdCampaign.budget}/day</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Duration:</span>
                  <span className="font-medium">{createdCampaign.duration} days</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Budget:</span>
                  <span className="font-medium">${createdCampaign.budget * createdCampaign.duration}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Estimated Reach:</span>
                  <span className="font-medium">{formatNumber(createdCampaign.impressions)}</span>
                </div>
              </div>
            </div>
            
            <div className="bg-blue-50 rounded-lg p-4 mb-6">
              <h4 className="font-medium text-blue-900 mb-2">What happens next?</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Your ad will start showing to your target audience</li>
                <li>• You'll receive performance updates in your dashboard</li>
                <li>• You can pause or modify the campaign anytime</li>
              </ul>
            </div>
            
            <Button onClick={onClose} className="w-full">
              Got it!
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Promote This Post</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Post Preview */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">{post.title}</h3>
            <p className="text-gray-600 text-sm mb-3">{post.caption.substring(0, 150)}...</p>
            <div className="flex gap-2">
              {parsedPlatforms.map(platform => (
                <span key={platform} className={`px-2 py-1 rounded text-xs ${getPlatformColor(platform)}`}>
                  {platform}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Campaign Settings */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Campaign Settings</h3>

              {/* Platform Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Choose Platform
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {parsedPlatforms.map((platform: string) => (
                    <label key={platform} className="flex items-center">
                      <input
                        type="radio"
                        name="platform"
                        value={platform}
                        checked={selectedPlatform === platform}
                        onChange={(e) => setSelectedPlatform(e.target.value)}
                        className="mr-3"
                      />
                      <span className={`px-3 py-2 rounded text-sm flex-1 ${getPlatformColor(platform)}`}>
                        {platform.charAt(0).toUpperCase() + platform.slice(1)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Budget */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Daily Budget
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {budgetOptions.map(amount => (
                    <button
                      key={amount}
                      onClick={() => setBudget(amount)}
                      className={`px-3 py-2 rounded text-sm border ${
                        budget === amount
                          ? 'bg-blue-100 border-blue-300 text-blue-800'
                          : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      ${amount}/day
                    </button>
                  ))}
                </div>
              </div>

              {/* Duration */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Campaign Duration
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {durationOptions.map(days => (
                    <button
                      key={days}
                      onClick={() => setDuration(days)}
                      className={`px-3 py-2 rounded text-sm border ${
                        duration === days
                          ? 'bg-blue-100 border-blue-300 text-blue-800'
                          : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {days} days
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Targeting */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Targeting</h3>

              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location (Optional)
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., New York, USA"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Age Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Age Range
                </label>
                <select
                  value={ageRange}
                  onChange={(e) => setAgeRange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {ageRangeOptions.map(range => (
                    <option key={range} value={range}>{range}</option>
                  ))}
                </select>
              </div>

              {/* Interests */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Interest Keywords
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={newInterest}
                    onChange={(e) => setNewInterest(e.target.value)}
                    placeholder="Add interest keyword"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    onKeyPress={(e) => e.key === 'Enter' && addInterest()}
                  />
                  <Button onClick={addInterest} size="sm">Add</Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {interests.map(interest => (
                    <span
                      key={interest}
                      className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm flex items-center gap-1"
                    >
                      {interest}
                      <button
                        onClick={() => removeInterest(interest)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Campaign Summary */}
          <div className="mt-6 bg-blue-50 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-3">Campaign Summary</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <div className="text-blue-600">Total Budget</div>
                <div className="font-bold text-blue-900">${totalBudget}</div>
              </div>
              <div>
                <div className="text-blue-600">Estimated Reach</div>
                <div className="font-bold text-blue-900">{formatNumber(estimatedReach)}</div>
              </div>
              <div>
                <div className="text-blue-600">Estimated Clicks</div>
                <div className="font-bold text-blue-900">{formatNumber(estimatedClicks)}</div>
              </div>
              <div>
                <div className="text-blue-600">Cost per Click</div>
                <div className="font-bold text-blue-900">${(totalBudget / estimatedClicks).toFixed(2)}</div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-6">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {isSubmitting ? 'Creating Campaign...' : `Start Campaign - $${totalBudget}`}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
