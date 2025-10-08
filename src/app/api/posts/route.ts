import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      title,
      caption,
      mediaUrl,
      platforms,
      status,
      scheduledAt,
      publishedAt,
      businessId
    } = body

    // Validate required fields - make businessId optional for demo
    if (!title || !caption || !platforms) {
      return NextResponse.json(
        { error: 'Missing required fields: title, caption, and platforms are required' },
        { status: 400 }
      )
    }

    // Determine the business ID to use
    let finalBusinessId = businessId

    // If no businessId provided, try to find or create a business for the user
    if (!finalBusinessId) {
      // Try to find an existing business for this user (assuming businessId might be userId)
      const userBusiness = await prisma.business.findFirst({
        where: { userId: businessId }
      })

      if (userBusiness) {
        finalBusinessId = userBusiness.id
      } else {
        // Create a default business for the user
        try {
          const newBusiness = await prisma.business.create({
            data: {
              name: 'My Business',
              industry: 'General',
              description: 'My social media business',
              socialGoals: JSON.stringify(['Increase brand awareness']),
              targetAudience: 'General audience',
              contentTypes: JSON.stringify(['Photos', 'Videos']),
              userId: businessId
            }
          })
          finalBusinessId = newBusiness.id
        } catch (error) {
          // If user doesn't exist or other error, fall back to demo
          finalBusinessId = 'demo-business-id'
        }
      }
    }

    // Ensure the business exists
    let business = await prisma.business.findUnique({
      where: { id: finalBusinessId }
    })

    // If business still doesn't exist, create demo business
    if (!business) {
      // Find or create demo user first
      let demoUser = await prisma.user.findUnique({
        where: { email: 'demo@example.com' }
      })

      if (!demoUser) {
        // Create demo user if it doesn't exist
        const bcrypt = require('bcryptjs')
        const hashedPassword = await bcrypt.hash('demo123', 12)
        
        demoUser = await prisma.user.create({
          data: {
            email: 'demo@example.com',
            password: hashedPassword,
            name: 'Demo User'
          }
        })
      }

      // Create a demo business with the demo user
      business = await prisma.business.create({
        data: {
          id: 'demo-business-id',
          name: 'Demo Business',
          industry: 'Technology',
          description: 'Demo business for testing posts',
          socialGoals: JSON.stringify(['Increase brand awareness']),
          targetAudience: 'General audience',
          contentTypes: JSON.stringify(['Product photos']),
          userId: demoUser.id
        }
      })
      finalBusinessId = business.id
    }

    // Create the post
    const post = await prisma.post.create({
      data: {
        title,
        caption,
        mediaUrl: mediaUrl || null,
        platforms: JSON.stringify(platforms),
        status: status || 'published',
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        publishedAt: publishedAt ? new Date(publishedAt) : (status === 'published' ? new Date() : null),
        businessId: finalBusinessId
      }
    })

    // Create schedule entries for scheduled posts
    if (status === 'scheduled' && scheduledAt) {
      const platformArray = Array.isArray(platforms) ? platforms : JSON.parse(platforms)
      
      for (const platform of platformArray) {
        await prisma.schedule.create({
          data: {
            postId: post.id,
            businessId: finalBusinessId,
            platform,
            scheduledAt: new Date(scheduledAt),
            status: 'pending'
          }
        })
      }
    }

    return NextResponse.json({
      success: true,
      post: {
        id: post.id,
        title: post.title,
        caption: post.caption,
        mediaUrl: post.mediaUrl,
        platforms: JSON.parse(post.platforms),
        status: post.status,
        scheduledAt: post.scheduledAt,
        publishedAt: post.publishedAt,
        createdAt: post.createdAt
      },
      message: `Post ${status === 'draft' ? 'saved as draft' : status === 'scheduled' ? 'scheduled' : 'published'} successfully!`
    })

  } catch (error) {
    console.error('Error creating post:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
    console.error('Error details:', errorMessage)
    return NextResponse.json(
      { error: `Failed to create post: ${errorMessage}` },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const businessId = searchParams.get('businessId')
    const userId = searchParams.get('userId')
    const status = searchParams.get('status')
    const limit = searchParams.get('limit')

    // Support both userId and businessId for backward compatibility
    let whereClause: any = {}
    
    if (userId) {
      // Find posts through user's businesses
      const userBusinesses = await prisma.business.findMany({
        where: { userId },
        select: { id: true }
      })
      
      if (userBusinesses.length > 0) {
        whereClause.businessId = {
          in: userBusinesses.map(b => b.id)
        }
      } else {
        // If user has no businesses, return empty result
        return NextResponse.json({ posts: [] })
      }
    } else if (businessId) {
      whereClause.businessId = businessId
    } else {
      return NextResponse.json(
        { error: 'Either userId or businessId is required' },
        { status: 400 }
      )
    }

    if (status) {
      whereClause.status = status
    }

    const posts = await prisma.post.findMany({
      where: whereClause,
      include: {
        schedules: true,
        business: {
          select: {
            name: true,
            industry: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: limit ? parseInt(limit) : undefined
    })

    // Add mock analytics data for demo purposes
    const postsWithAnalytics = posts.map(post => ({
      ...post,
      impressions: Math.floor(Math.random() * 1000) + 100,
      likes: Math.floor(Math.random() * 50) + 5,
      comments: Math.floor(Math.random() * 20) + 1,
      shares: Math.floor(Math.random() * 10)
    }))

    return NextResponse.json({ posts: postsWithAnalytics })

  } catch (error) {
    console.error('Error fetching posts:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
