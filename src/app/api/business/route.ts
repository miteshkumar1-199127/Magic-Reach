import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../auth/[...nextauth]/route'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, industry, description, website, socialGoals, targetAudience, contentTypes, catalogueItems } = body

    // Validate required fields
    if (!name || !industry || !description || !targetAudience) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Find or create a default demo user for immediate functionality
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

    // Try to get the current user session, but fall back to demo user if not available
    let userId = demoUser.id
    try {
      const session = await getServerSession(authOptions)
      if (session && session.user?.id) {
        userId = session.user.id
      }
    } catch (error) {
      console.log('Session not available, using demo user')
    }

    // Create business profile associated with the user (or demo user)
    const business = await prisma.business.create({
      data: {
        name,
        industry,
        description,
        website: website || null,
        socialGoals: JSON.stringify(socialGoals || []),
        targetAudience,
        contentTypes: JSON.stringify(contentTypes || []),
        catalogue: JSON.stringify(catalogueItems || []),
        userId: userId,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    })

    // Create individual catalogue items if provided
    if (catalogueItems && catalogueItems.length > 0) {
      const catalogueItemsData = catalogueItems.map((item: any) => ({
        name: item.name,
        description: item.description || null,
        category: item.category || null,
        price: item.price || null,
        imageUrl: item.imageUrl || null,
        businessId: business.id,
        createdAt: new Date(),
        updatedAt: new Date()
      }))

      await prisma.catalogueItem.createMany({
        data: catalogueItemsData
      })
    }

    // Trigger webhook for business registration
    await triggerWebhook('business.registered', {
      businessId: business.id,
      name: business.name,
      industry: business.industry,
      timestamp: new Date().toISOString()
    })

    return NextResponse.json({
      success: true,
      business: {
        id: business.id,
        name: business.name,
        industry: business.industry,
        description: business.description,
        website: business.website,
        socialGoals: JSON.parse(business.socialGoals),
        targetAudience: business.targetAudience,
        contentTypes: JSON.parse(business.contentTypes),
        createdAt: business.createdAt
      }
    })

  } catch (error) {
    console.error('Business creation error:', error)
    return NextResponse.json(
      { error: 'Failed to create business profile' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    // Get the current user session
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const businessId = searchParams.get('businessId')

    if (businessId) {
      // Get specific business - ensure it belongs to the current user
      const business = await prisma.business.findFirst({
        where: { 
          id: businessId,
          userId: session.user.id
        }
      })

      if (!business) {
        return NextResponse.json(
          { error: 'Business not found' },
          { status: 404 }
        )
      }

      return NextResponse.json({
        success: true,
        business: {
          id: business.id,
          name: business.name,
          industry: business.industry,
          description: business.description,
          website: business.website,
          socialGoals: JSON.parse(business.socialGoals),
          targetAudience: business.targetAudience,
          contentTypes: JSON.parse(business.contentTypes),
          createdAt: business.createdAt
        }
      })
    } else {
      // Get all businesses for the current user
      const businesses = await prisma.business.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: 'desc' }
      })

      return NextResponse.json({
        success: true,
        businesses: businesses.map(business => ({
          id: business.id,
          name: business.name,
          industry: business.industry,
          description: business.description,
          website: business.website,
          socialGoals: JSON.parse(business.socialGoals),
          targetAudience: business.targetAudience,
          contentTypes: JSON.parse(business.contentTypes),
          createdAt: business.createdAt
        }))
      })
    }

  } catch (error) {
    console.error('Business fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch business profile' },
      { status: 500 }
    )
  }
}

// Webhook function to trigger real-time events
async function triggerWebhook(event: string, data: any) {
  try {
    // In a real application, you would send this to your webhook URL
    // For demo purposes, we'll log it and store it in a simple webhook log
    const webhookPayload = {
      event,
      data,
      timestamp: new Date().toISOString(),
      id: `webhook_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    }

    console.log('🔔 Webhook triggered:', webhookPayload)

    // Store webhook event for demo purposes
    // In production, you'd send this to external webhook URLs
    global.webhookEvents = global.webhookEvents || []
    global.webhookEvents.push(webhookPayload)

    // Keep only last 100 events
    if (global.webhookEvents.length > 100) {
      global.webhookEvents = global.webhookEvents.slice(-100)
    }

    return true
  } catch (error) {
    console.error('Webhook trigger error:', error)
    return false
  }
}

// Export the webhook function for use in other API routes
export { triggerWebhook }
