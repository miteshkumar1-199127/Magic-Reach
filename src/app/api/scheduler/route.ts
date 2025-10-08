import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { triggerWebhook } from '../webhooks/route'

const prisma = new PrismaClient()

// Generate mock URL for published posts
function generateMockUrl(platform: string, postId: string): string {
  return `https://mock.social/${platform}/${postId}`
}

// Generate mock analytics based on post characteristics and platform
function generateMockAnalytics(post: any, platform: string, publishedAt: Date) {
  const captionLength = post.caption.length
  const isWeekend = publishedAt.getDay() === 0 || publishedAt.getDay() === 6
  const hasMedia = !!post.mediaUrl
  
  // Base multipliers for different platforms
  const platformMultipliers = {
    instagram: { impressions: 1.2, likes: 1.0, comments: 0.8, clicks: 0.6 },
    facebook: { impressions: 1.0, likes: 0.8, comments: 1.2, clicks: 1.0 },
    whatsapp: { impressions: 0.5, likes: 0.3, comments: 0.2, clicks: 1.5 }
  }
  
  const multiplier = platformMultipliers[platform as keyof typeof platformMultipliers] || platformMultipliers.instagram
  
  // Base analytics (random with some logic)
  let baseImpressions = Math.floor(Math.random() * 500) + 100
  
  // Longer captions = more impressions
  if (captionLength > 200) baseImpressions *= 1.5
  if (captionLength > 100) baseImpressions *= 1.2
  
  // Weekend posts get higher engagement
  if (isWeekend) baseImpressions *= 1.3
  
  // Posts with media get more engagement
  if (hasMedia) baseImpressions *= 1.4
  
  // Apply platform multiplier
  const impressions = Math.floor(baseImpressions * multiplier.impressions)
  
  // Calculate other metrics based on impressions
  const likes = Math.floor(impressions * (0.05 + Math.random() * 0.1) * multiplier.likes)
  const comments = Math.floor(impressions * (0.01 + Math.random() * 0.03) * multiplier.comments)
  const clicks = Math.floor(impressions * (0.02 + Math.random() * 0.05) * multiplier.clicks)
  
  return {
    impressions: Math.max(impressions, 50),
    likes: Math.max(likes, 1),
    comments: Math.max(comments, 0),
    clicks: Math.max(clicks, 1)
  }
}

// Function to check and publish scheduled posts
async function processScheduledPosts() {
  try {
    const now = new Date()
    
    // Find all pending schedules that are due for publishing
    const dueSchedules = await prisma.schedule.findMany({
      where: {
        status: 'pending',
        scheduledAt: {
          lte: now
        }
      },
      include: {
        post: true,
        business: true
      }
    })

    console.log(`Found ${dueSchedules.length} posts ready for publishing`)

    const results = []

    for (const schedule of dueSchedules) {
      try {
        // Generate mock URL for this platform/post combination
        const mockUrl = generateMockUrl(schedule.platform, schedule.postId)
        
        // Update the schedule to published status with mock URL
        await prisma.schedule.update({
          where: {
            id: schedule.id
          },
          data: {
            status: 'published',
            publishedUrl: mockUrl,
            updatedAt: now
          }
        })

        // Check if all schedules for this post are now published
        const remainingPendingSchedules = await prisma.schedule.count({
          where: {
            postId: schedule.postId,
            status: 'pending'
          }
        })

        // Generate mock analytics for this published schedule
        const analytics = generateMockAnalytics(schedule.post, schedule.platform, now)
        
        // If no more pending schedules for this post, update the post status and aggregate analytics
        if (remainingPendingSchedules === 0) {
          // Get all published schedules for this post to aggregate analytics
          const allPublishedSchedules = await prisma.schedule.findMany({
            where: {
              postId: schedule.postId,
              status: 'published'
            }
          })
          
          // Calculate total analytics across all platforms
          let totalImpressions = 0
          let totalLikes = 0
          let totalComments = 0
          let totalClicks = 0
          
          // Add analytics for each published schedule
          for (const pubSchedule of allPublishedSchedules) {
            const scheduleAnalytics = pubSchedule.id === schedule.id 
              ? analytics 
              : generateMockAnalytics(schedule.post, pubSchedule.platform, now)
            
            totalImpressions += scheduleAnalytics.impressions
            totalLikes += scheduleAnalytics.likes
            totalComments += scheduleAnalytics.comments
            totalClicks += scheduleAnalytics.clicks
          }
          
          // Update the post with aggregated analytics
          await prisma.post.update({
            where: {
              id: schedule.postId
            },
            data: {
              status: 'published',
              publishedAt: now,
              impressions: totalImpressions,
              likes: totalLikes,
              comments: totalComments,
              clicks: totalClicks,
              updatedAt: now
            }
          })
        }

        console.log(`Published post ${schedule.postId} on ${schedule.platform} - URL: ${mockUrl}`)
        
        // Trigger webhook for post publication
        await triggerWebhook('post.published', {
          scheduleId: schedule.id,
          postId: schedule.postId,
          postTitle: schedule.post.title,
          platform: schedule.platform,
          publishedUrl: mockUrl,
          businessId: schedule.businessId,
          analytics: analytics,
          timestamp: now.toISOString()
        })
        
        results.push({
          scheduleId: schedule.id,
          postId: schedule.postId,
          platform: schedule.platform,
          publishedUrl: mockUrl,
          status: 'success'
        })
        
      } catch (error) {
        console.error(`Error publishing schedule ${schedule.id}:`, error)
        
        // Mark this schedule as failed
        await prisma.schedule.update({
          where: {
            id: schedule.id
          },
          data: {
            status: 'failed',
            errorMessage: error instanceof Error ? error.message : 'Unknown error',
            updatedAt: now
          }
        })

        results.push({
          scheduleId: schedule.id,
          postId: schedule.postId,
          platform: schedule.platform,
          status: 'failed',
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    return {
      processed: dueSchedules.length,
      results,
      timestamp: now.toISOString()
    }

  } catch (error) {
    console.error('Error in processScheduledPosts:', error)
    throw error
  }
}

// GET endpoint to manually trigger the scheduler or check status
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const action = searchParams.get('action')
    const userId = searchParams.get('userId')
    const businessId = searchParams.get('businessId')

    if (action === 'process') {
      // Manually trigger processing of scheduled posts
      const result = await processScheduledPosts()
      
      return NextResponse.json({
        success: true,
        message: `Processed ${result.processed} scheduled posts`,
        data: result
      })
    } else {
      // Build where clause for user-specific or business-specific data
      let whereClause: any = {
        status: 'pending'
      }

      if (userId) {
        // Find schedules through user's businesses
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
          return NextResponse.json({
            success: true,
            data: {
              pendingDue: 0,
              upcomingSchedules: []
            }
          })
        }
      } else if (businessId) {
        whereClause.businessId = businessId
      }

      // Return status of pending schedules
      const pendingCount = await prisma.schedule.count({
        where: {
          ...whereClause,
          scheduledAt: {
            lte: new Date()
          }
        }
      })

      const upcomingSchedules = await prisma.schedule.findMany({
        where: {
          ...whereClause,
          scheduledAt: {
            gt: new Date()
          }
        },
        include: {
          post: {
            select: {
              title: true,
              caption: true
            }
          },
          business: {
            select: {
              name: true
            }
          }
        },
        orderBy: {
          scheduledAt: 'asc'
        },
        take: 10
      })

      return NextResponse.json({
        success: true,
        data: {
          pendingDue: pendingCount,
          upcomingSchedules: upcomingSchedules.map(schedule => ({
            id: schedule.id,
            postTitle: schedule.post.title,
            platform: schedule.platform,
            scheduledAt: schedule.scheduledAt,
            timeUntilPublish: Math.max(0, schedule.scheduledAt.getTime() - Date.now()),
            businessName: schedule.business.name
          }))
        }
      })
    }

  } catch (error) {
    console.error('Error in scheduler API:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

// POST endpoint for webhook or external triggers
export async function POST(request: NextRequest) {
  try {
    const result = await processScheduledPosts()
    
    return NextResponse.json({
      success: true,
      message: `Processed ${result.processed} scheduled posts`,
      data: result
    })

  } catch (error) {
    console.error('Error in scheduler POST:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
