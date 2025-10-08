import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const businessId = searchParams.get('businessId')
    const userId = searchParams.get('userId')
    const timeRange = searchParams.get('timeRange') || '30' // days

    // Support both userId and businessId for backward compatibility
    let whereClause: any = {
      status: 'published'
    }
    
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
        // If user has no businesses, return empty analytics
        return NextResponse.json({
          success: true,
          data: {
            totals: {
              impressions: 0,
              likes: 0,
              comments: 0,
              clicks: 0,
              posts: 0,
              engagementRate: 0
            },
            platformStats: {},
            topPosts: [],
            dailyAnalytics: [],
            timeRange: parseInt(timeRange)
          }
        })
      }
    } else if (businessId) {
      whereClause.businessId = businessId
    } else {
      return NextResponse.json(
        { error: 'Either userId or businessId is required' },
        { status: 400 }
      )
    }

    const daysAgo = parseInt(timeRange)
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - daysAgo)
    
    whereClause.publishedAt = {
      gte: startDate
    }

    // Get published posts with analytics
    const publishedPosts = await prisma.post.findMany({
      where: whereClause,
      include: {
        schedules: {
          where: {
            status: 'published'
          }
        }
      },
      orderBy: {
        publishedAt: 'desc'
      }
    })

    // Calculate totals
    const totals = publishedPosts.reduce((acc, post) => {
      acc.impressions += post.impressions
      acc.likes += post.likes
      acc.comments += post.comments
      acc.clicks += post.clicks
      acc.posts += 1
      return acc
    }, {
      impressions: 0,
      likes: 0,
      comments: 0,
      clicks: 0,
      posts: 0
    })

    // Calculate engagement rate
    const engagementRate = totals.impressions > 0 
      ? ((totals.likes + totals.comments) / totals.impressions * 100).toFixed(2)
      : '0.00'

    // Group by platform
    const platformStats: Record<string, {
      posts: number;
      impressions: number;
      likes: number;
      comments: number;
      clicks: number;
    }> = {}
    
    publishedPosts.forEach(post => {
      const platforms = JSON.parse(post.platforms)
      const platformCount = platforms.length
      
      platforms.forEach((platform: string) => {
        if (!platformStats[platform]) {
          platformStats[platform] = {
            posts: 0,
            impressions: 0,
            likes: 0,
            comments: 0,
            clicks: 0
          }
        }
        
        // Distribute analytics across platforms (rough approximation)
        platformStats[platform].posts += 1
        platformStats[platform].impressions += Math.floor(post.impressions / platformCount)
        platformStats[platform].likes += Math.floor(post.likes / platformCount)
        platformStats[platform].comments += Math.floor(post.comments / platformCount)
        platformStats[platform].clicks += Math.floor(post.clicks / platformCount)
      })
    })

    // Get top performing posts
    const topPosts = publishedPosts
      .sort((a, b) => (b.impressions + b.likes * 10 + b.comments * 15) - (a.impressions + a.likes * 10 + a.comments * 15))
      .slice(0, 10)
      .map(post => ({
        id: post.id,
        title: post.title,
        caption: post.caption.substring(0, 100) + (post.caption.length > 100 ? '...' : ''),
        platforms: JSON.parse(post.platforms),
        publishedAt: post.publishedAt,
        impressions: post.impressions,
        likes: post.likes,
        comments: post.comments,
        clicks: post.clicks,
        engagementScore: post.impressions + post.likes * 10 + post.comments * 15,
        schedules: post.schedules.map(schedule => ({
          platform: schedule.platform,
          publishedUrl: schedule.publishedUrl
        }))
      }))

    // Daily analytics for chart
    const dailyAnalytics = []
    for (let i = daysAgo - 1; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dayStart = new Date(date.setHours(0, 0, 0, 0))
      const dayEnd = new Date(date.setHours(23, 59, 59, 999))
      
      const dayPosts = publishedPosts.filter(post => 
        post.publishedAt && 
        post.publishedAt >= dayStart && 
        post.publishedAt <= dayEnd
      )
      
      const dayTotals = dayPosts.reduce((acc, post) => {
        acc.impressions += post.impressions
        acc.likes += post.likes
        acc.comments += post.comments
        acc.clicks += post.clicks
        acc.posts += 1
        return acc
      }, {
        impressions: 0,
        likes: 0,
        comments: 0,
        clicks: 0,
        posts: 0
      })
      
      dailyAnalytics.push({
        date: dayStart.toISOString().split('T')[0],
        ...dayTotals
      })
    }

    return NextResponse.json({
      success: true,
      data: {
        totals: {
          ...totals,
          engagementRate: parseFloat(engagementRate)
        },
        platformStats,
        topPosts,
        dailyAnalytics,
        timeRange: daysAgo
      }
    })

  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
