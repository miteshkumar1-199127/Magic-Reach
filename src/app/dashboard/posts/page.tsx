'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import PromotePostModal from '@/components/PromotePostModal'

interface Post {
  id: string
  title: string
  caption: string
  platforms: string[]
  status: string
  createdAt: string
  publishedAt?: string
  impressions: number
  likes: number
  comments: number
  mediaUrl?: string
}

export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'draft' | 'scheduled' | 'published'>('all')
  const [promoteModalOpen, setPromoteModalOpen] = useState(false)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)

  const businessId = 'demo-business-id' // Mock business ID

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/posts?businessId=${businessId}`)
      const data = await response.json()
      
      if (response.ok) {
        setPosts(data.posts || [])
      } else {
        console.error('Error fetching posts:', data.error)
      }
    } catch (error) {
      console.error('Error fetching posts:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredPosts = posts.filter(post => {
    if (filter === 'all') return true
    return post.status === filter
  })

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num.toString()
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getPlatformColor = (platform: string) => {
    const colors = {
      instagram: 'bg-pink-100 text-pink-800',
      facebook: 'bg-blue-100 text-blue-800',
      whatsapp: 'bg-green-100 text-green-800'
    }
    return colors[platform as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  const getStatusColor = (status: string) => {
    const colors = {
      draft: 'bg-gray-100 text-gray-800',
      scheduled: 'bg-yellow-100 text-yellow-800',
      published: 'bg-green-100 text-green-800'
    }
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'draft':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        )
      case 'scheduled':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )
      case 'published':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        )
      default:
        return null
    }
  }

  const handlePromotePost = (post: Post) => {
    setSelectedPost(post)
    setPromoteModalOpen(true)
  }

  const handlePromoteSuccess = () => {
    setPromoteModalOpen(false)
    setSelectedPost(null)
    fetchPosts() // Refresh posts to show updated data
  }

  const deletePost = async (postId: string) => {
    if (!confirm('Are you sure you want to delete this post?')) return

    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setPosts(posts.filter(post => post.id !== postId))
      } else {
        alert('Error deleting post. Please try again.')
      }
    } catch (error) {
      console.error('Error deleting post:', error)
      alert('Error deleting post. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="px-4 py-6 sm:px-0">
        <div className="max-w-6xl mx-auto">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading posts...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">All Posts</h1>
              <p className="text-gray-600 mt-2">
                Manage all your social media posts in one place.
              </p>
            </div>
            <Link href="/dashboard/compose">
              <Button className="bg-blue-600 hover:bg-blue-700">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create New Post
              </Button>
            </Link>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg shadow border">
              <div className="flex items-center">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Total Posts</p>
                  <p className="text-2xl font-semibold text-gray-900">{posts.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow border">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Published</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {posts.filter(p => p.status === 'published').length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow border">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Scheduled</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {posts.filter(p => p.status === 'scheduled').length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow border">
              <div className="flex items-center">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Drafts</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {posts.filter(p => p.status === 'draft').length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { key: 'all', label: 'All Posts', count: posts.length },
                { key: 'published', label: 'Published', count: posts.filter(p => p.status === 'published').length },
                { key: 'scheduled', label: 'Scheduled', count: posts.filter(p => p.status === 'scheduled').length },
                { key: 'draft', label: 'Drafts', count: posts.filter(p => p.status === 'draft').length }
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setFilter(tab.key as any)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    filter === tab.key
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Posts List */}
        {filteredPosts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">📝</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {filter === 'all' ? 'No posts yet' : `No ${filter} posts`}
            </h3>
            <p className="text-gray-500 mb-6">
              {filter === 'all' 
                ? 'Create your first post to get started with social media management.'
                : `You don't have any ${filter} posts at the moment.`
              }
            </p>
            <Link href="/dashboard/compose">
              <Button>Create Your First Post</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPosts.map((post) => (
              <div key={post.id} className="bg-white rounded-lg shadow border p-6 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{post.title}</h3>
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(post.status)}`}>
                        {getStatusIcon(post.status)}
                        {post.status.charAt(0).toUpperCase() + post.status.slice(1)}
                      </span>
                    </div>
                    
                    {/* Post Image */}
                    {post.mediaUrl && (
                      <div className="mb-3">
                        <img 
                          src={post.mediaUrl} 
                          alt={post.title}
                          className="w-full max-w-md h-48 object-cover rounded-lg border"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                    
                    <p className="text-gray-600 mb-3 line-clamp-2">{post.caption}</p>
                    
                    {/* Platforms */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {(() => {
                        try {
                          const platforms = typeof post.platforms === 'string' ? JSON.parse(post.platforms) : post.platforms
                          return Array.isArray(platforms) ? platforms.map((platform: string) => (
                            <span key={platform} className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${getPlatformColor(platform)}`}>
                              {platform.toLowerCase() === 'facebook' && (
                                <img 
                                  src="/fb-logo.png" 
                                  alt="Facebook" 
                                  className="w-3 h-3"
                                />
                              )}
                              {platform.toLowerCase() === 'instagram' && (
                                <img 
                                  src="/instagram-logo.webp" 
                                  alt="Instagram" 
                                  className="w-3 h-3"
                                />
                              )}
                              {platform.toLowerCase() === 'whatsapp' && (
                                <img 
                                  src="/whatsapp-logo.webp" 
                                  alt="WhatsApp" 
                                  className="w-3 h-3"
                                />
                              )}
                              {platform.charAt(0).toUpperCase() + platform.slice(1)}
                            </span>
                          )) : []
                        } catch (error) {
                          console.error('Error parsing platforms:', error)
                          return []
                        }
                      })()}
                    </div>

                    {/* Metadata */}
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>Created: {formatDate(post.createdAt)}</span>
                      {post.publishedAt && (
                        <span>Published: {formatDate(post.publishedAt)}</span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 ml-4">
                    {post.status === 'published' && (
                      <>
                        <div className="text-right text-sm text-gray-500 mr-3">
                          <div>{formatNumber(post.impressions)} views</div>
                          <div>{formatNumber(post.likes)} likes</div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handlePromotePost(post)}
                          className="text-green-600 hover:text-green-700 hover:bg-green-50"
                        >
                          Promote
                        </Button>
                      </>
                    )}
                    
                    <Link href={`/dashboard/compose?edit=${post.id}`}>
                      <Button size="sm" variant="outline">
                        Edit
                      </Button>
                    </Link>
                    
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => deletePost(post.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      Delete
                    </Button>
                  </div>
                </div>

                {/* Performance metrics for published posts */}
                {post.status === 'published' && (
                  <div className="border-t pt-4 mt-4">
                    <div className="grid grid-cols-4 gap-4 text-center">
                      <div>
                        <div className="text-lg font-semibold text-gray-900">{formatNumber(post.impressions)}</div>
                        <div className="text-xs text-gray-500">Impressions</div>
                      </div>
                      <div>
                        <div className="text-lg font-semibold text-gray-900">{formatNumber(post.likes)}</div>
                        <div className="text-xs text-gray-500">Likes</div>
                      </div>
                      <div>
                        <div className="text-lg font-semibold text-gray-900">{formatNumber(post.comments)}</div>
                        <div className="text-xs text-gray-500">Comments</div>
                      </div>
                      <div>
                        <div className="text-lg font-semibold text-gray-900">
                          {post.impressions > 0 ? ((post.likes + post.comments) / post.impressions * 100).toFixed(1) : '0.0'}%
                        </div>
                        <div className="text-xs text-gray-500">Engagement</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Promote Post Modal */}
        {selectedPost && (
          <PromotePostModal
            isOpen={promoteModalOpen}
            onClose={() => setPromoteModalOpen(false)}
            post={selectedPost}
            businessId={businessId}
            onSuccess={handlePromoteSuccess}
          />
        )}
      </div>
    </div>
  )
}
