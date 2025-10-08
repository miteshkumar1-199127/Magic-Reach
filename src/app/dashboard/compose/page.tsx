'use client'

import { useState, useRef, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'

interface PostIdea {
  title: string
  caption: string
  hashtags: string
}

export default function ComposePage() {
  const { data: session } = useSession()
  const [formData, setFormData] = useState({
    title: '',
    caption: '',
    mediaUrl: '',
    platforms: [] as string[],
    scheduledAt: '',
    businessId: '' // This would be selected from user's businesses
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadedImage, setUploadedImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [userBusinessId, setUserBusinessId] = useState<string>('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Get user's business ID
  useEffect(() => {
    const fetchUserBusiness = async () => {
      if (session?.user?.id) {
        try {
          const response = await fetch(`/api/business?userId=${session.user.id}`)
          if (response.ok) {
            const data = await response.json()
            if (data.businesses && data.businesses.length > 0) {
              setUserBusinessId(data.businesses[0].id)
            }
          }
        } catch (error) {
          console.error('Error fetching user business:', error)
        }
      }
    }
    
    fetchUserBusiness()
  }, [session])

  // Check for selected idea from localStorage on component mount
  useEffect(() => {
    const selectedIdea = localStorage.getItem('selectedIdea')
    if (selectedIdea) {
      try {
        const idea: PostIdea = JSON.parse(selectedIdea)
        setFormData(prev => ({
          ...prev,
          title: idea.title,
          caption: `${idea.caption}\n\n${idea.hashtags}`
        }))
        // Clear the localStorage after using the idea
        localStorage.removeItem('selectedIdea')
      } catch (error) {
        console.error('Error parsing selected idea:', error)
      }
    }
  }, [])

  const platforms = [
    { id: 'instagram', name: 'Instagram', color: 'bg-pink-500' },
    { id: 'facebook', name: 'Facebook', color: 'bg-blue-600' },
    { id: 'whatsapp', name: 'WhatsApp', color: 'bg-green-500' }
  ]

  const handlePlatformToggle = (platformId: string) => {
    setFormData(prev => ({
      ...prev,
      platforms: prev.platforms.includes(platformId)
        ? prev.platforms.filter(p => p !== platformId)
        : [...prev.platforms, platformId]
    }))
  }

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file')
        return
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB')
        return
      }

      setUploadedImage(file)
      
      // Create preview URL
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        setImagePreview(result)
        // Update mediaUrl with the data URL for now
        setFormData(prev => ({ ...prev, mediaUrl: result }))
      }
      reader.readAsDataURL(file)
    }
  }

  const removeImage = () => {
    setUploadedImage(null)
    setImagePreview('')
    setFormData(prev => ({ ...prev, mediaUrl: '' }))
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSubmit = async (action: 'draft' | 'schedule' | 'publish') => {
    setIsSubmitting(true)
    
    try {
      const postData = {
        ...formData,
        platforms: formData.platforms, // Send as array, API will stringify
        status: action === 'draft' ? 'draft' : action === 'schedule' ? 'scheduled' : 'published',
        scheduledAt: action === 'schedule' ? formData.scheduledAt : null,
        publishedAt: action === 'publish' ? new Date().toISOString() : null,
        businessId: userBusinessId || formData.businessId || session?.user?.id || 'demo-business-id'
      }

      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(postData)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to submit post')
      }
      
      alert(result.message || `Post ${action === 'draft' ? 'saved as draft' : action === 'schedule' ? 'scheduled' : 'published'} successfully!`)
      
      // Reset form after successful submission
      if (action !== 'draft') {
        setFormData({
          title: '',
          caption: '',
          mediaUrl: '',
          platforms: [],
          scheduledAt: '',
          businessId: ''
        })
        // Reset image upload state
        setUploadedImage(null)
        setImagePreview('')
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
      }
    } catch (error) {
      console.error('Error submitting post:', error)
      alert(error instanceof Error ? error.message : 'Error submitting post. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const canSchedule = formData.title && formData.caption && formData.platforms.length > 0 && formData.scheduledAt
  const canPublish = formData.title && formData.caption && formData.platforms.length > 0
  const canSaveDraft = formData.title || formData.caption

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create New Post</h1>
          <p className="text-gray-600 mt-2">
            Compose your social media post and choose where to publish it.
          </p>
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="p-6">
            <form className="space-y-6">
              {/* Title Field */}
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  Post Title
                </label>
                <input
                  type="text"
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter a catchy title for your post..."
                />
              </div>

              {/* Caption Field */}
              <div>
                <label htmlFor="caption" className="block text-sm font-medium text-gray-700 mb-2">
                  Caption
                </label>
                <textarea
                  id="caption"
                  rows={4}
                  value={formData.caption}
                  onChange={(e) => setFormData(prev => ({ ...prev, caption: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Write your post caption here..."
                />
                <p className="text-sm text-gray-500 mt-1">
                  {formData.caption.length} characters
                </p>
              </div>

              {/* Image Upload Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload Image (Optional)
                </label>
                
                {!imagePreview ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="image-upload"
                    />
                    <label
                      htmlFor="image-upload"
                      className="cursor-pointer flex flex-col items-center"
                    >
                      <svg
                        className="w-12 h-12 text-gray-400 mb-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                        />
                      </svg>
                      <p className="text-sm text-gray-600 mb-2">
                        <span className="font-medium text-blue-600 hover:text-blue-500">
                          Click to upload
                        </span>{' '}
                        or drag and drop
                      </p>
                      <p className="text-xs text-gray-500">
                        PNG, JPG, GIF up to 5MB
                      </p>
                    </label>
                  </div>
                ) : (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Uploaded preview"
                      className="w-full max-w-md h-auto rounded-lg border border-gray-300"
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                    <div className="mt-2 flex items-center text-sm text-gray-600">
                      <span className="font-medium">{uploadedImage?.name}</span>
                      <span className="ml-2">
                        ({uploadedImage ? (uploadedImage.size / 1024 / 1024).toFixed(2) : '0'} MB)
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Platform Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Select Platforms
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {platforms.map((platform) => (
                    <div
                      key={platform.id}
                      onClick={() => handlePlatformToggle(platform.id)}
                      className={`relative cursor-pointer rounded-lg border p-4 hover:bg-gray-50 ${
                        formData.platforms.includes(platform.id)
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-300'
                      }`}
                    >
                      <div className="flex items-center">
                        <div className={`w-4 h-4 rounded-full ${platform.color} mr-3`}></div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">
                            {platform.name}
                          </p>
                        </div>
                        {formData.platforms.includes(platform.id) && (
                          <div className="text-blue-500">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                {formData.platforms.length === 0 && (
                  <p className="text-sm text-red-500 mt-2">Please select at least one platform</p>
                )}
              </div>

              {/* Schedule Date/Time */}
              <div>
                <label htmlFor="scheduledAt" className="block text-sm font-medium text-gray-700 mb-2">
                  Schedule Date & Time (Optional)
                </label>
                <input
                  type="datetime-local"
                  id="scheduledAt"
                  value={formData.scheduledAt}
                  onChange={(e) => setFormData(prev => ({ ...prev, scheduledAt: e.target.value }))}
                  min={new Date().toISOString().slice(0, 16)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-200">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleSubmit('draft')}
                  disabled={!canSaveDraft || isSubmitting}
                  className="flex-1"
                >
                  {isSubmitting ? 'Saving...' : 'Save Draft'}
                </Button>
                
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => handleSubmit('schedule')}
                  disabled={!canSchedule || isSubmitting}
                  className="flex-1"
                >
                  {isSubmitting ? 'Scheduling...' : 'Schedule Post'}
                </Button>
                
                <Button
                  type="button"
                  onClick={() => handleSubmit('publish')}
                  disabled={!canPublish || isSubmitting}
                  className="flex-1"
                >
                  {isSubmitting ? 'Publishing...' : 'Publish Now'}
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* Preview Section */}
        {(formData.title || formData.caption) && (
          <div className="mt-8 bg-white shadow rounded-lg">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Preview</h3>
              <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                {formData.title && (
                  <h4 className="font-semibold text-gray-900 mb-2">{formData.title}</h4>
                )}
                {formData.caption && (
                  <p className="text-gray-700 whitespace-pre-wrap">{formData.caption}</p>
                )}
                {imagePreview && (
                  <div className="mt-3">
                    <img
                      src={imagePreview}
                      alt="Post media"
                      className="max-w-full h-auto rounded-lg border border-gray-200"
                    />
                  </div>
                )}
                {formData.platforms.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {formData.platforms.map(platformId => {
                      const platform = platforms.find(p => p.id === platformId)
                      return platform ? (
                        <span
                          key={platformId}
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium text-white ${platform.color}`}
                        >
                          {platform.name}
                        </span>
                      ) : null
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
