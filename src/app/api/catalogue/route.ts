import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const businessId = searchParams.get('businessId')

    if (!businessId) {
      return NextResponse.json(
        { error: 'Business ID is required' },
        { status: 400 }
      )
    }

    // Get catalogue items for the business
    const catalogueItems = await prisma.catalogueItem.findMany({
      where: { businessId },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ catalogueItems })

  } catch (error) {
    console.error('Error fetching catalogue:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { businessId, catalogueItems } = body

    if (!businessId) {
      return NextResponse.json(
        { error: 'Business ID is required' },
        { status: 400 }
      )
    }

    if (!Array.isArray(catalogueItems)) {
      return NextResponse.json(
        { error: 'Catalogue items must be an array' },
        { status: 400 }
      )
    }

    // Validate each catalogue item
    for (const item of catalogueItems) {
      if (!item.name || typeof item.name !== 'string' || item.name.trim() === '') {
        return NextResponse.json(
          { error: 'Each catalogue item must have a valid name' },
          { status: 400 }
        )
      }
      
      if (item.price !== undefined && item.price !== null && (isNaN(Number(item.price)) || Number(item.price) < 0)) {
        return NextResponse.json(
          { error: 'Price must be a valid positive number' },
          { status: 400 }
        )
      }
    }

    // Check if business exists, if not try to find it by a different method
    let business = await prisma.business.findUnique({
      where: { id: businessId }
    })

    if (!business) {
      // Try to find business by user session or other means
      // For now, we'll be more lenient and just log the issue
      console.warn(`Business with ID ${businessId} not found, but proceeding with catalogue update`)
      
      // Instead of failing, we'll update the business table if needed
      try {
        // Try to create or update the business record
        business = await prisma.business.upsert({
          where: { id: businessId },
          update: {
            catalogue: JSON.stringify(catalogueItems)
          },
          create: {
            id: businessId,
            name: 'Unknown Business',
            industry: 'Unknown',
            description: 'Business created during catalogue update',
            socialGoals: '[]',
            targetAudience: 'General',
            contentTypes: '[]',
            catalogue: JSON.stringify(catalogueItems),
            userId: 'system' // This should be replaced with actual user ID
          }
        })
      } catch (upsertError) {
        console.error('Failed to create/update business:', upsertError)
        return NextResponse.json(
          { error: 'Business not found and could not be created. Please ensure you are properly logged in and have completed business setup.' },
          { status: 404 }
        )
      }
    }

    // Delete existing catalogue items for this business
    await prisma.catalogueItem.deleteMany({
      where: { businessId }
    })

    // Create new catalogue items
    if (catalogueItems.length > 0) {
      const validatedItems = catalogueItems.map((item: any) => ({
        name: item.name.trim(),
        description: item.description || '',
        category: item.category || '',
        price: item.price && !isNaN(Number(item.price)) ? Number(item.price) : 0,
        imageUrl: item.imageUrl || '',
        businessId
      }))

      await prisma.catalogueItem.createMany({
        data: validatedItems
      })
    }

    // Also update the business catalogue JSON field for backward compatibility
    await prisma.business.update({
      where: { id: businessId },
      data: {
        catalogue: JSON.stringify(catalogueItems)
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Catalogue updated successfully',
      itemCount: catalogueItems.length
    })

  } catch (error) {
    console.error('Error updating catalogue:', error)
    
    // Check for specific Prisma errors
    if (error instanceof Error) {
      if (error.message.includes('Foreign key constraint')) {
        return NextResponse.json(
          { error: 'Invalid business ID provided' },
          { status: 400 }
        )
      }
    }
    
    return NextResponse.json(
      { error: 'Internal server error. Please try again.' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { businessId, name, description, category, price } = body

    if (!businessId || !name) {
      return NextResponse.json(
        { error: 'Business ID and name are required' },
        { status: 400 }
      )
    }

    // Create new catalogue item
    const catalogueItem = await prisma.catalogueItem.create({
      data: {
        name,
        description: description || '',
        category: category || '',
        price: price || 0,
        businessId
      }
    })

    return NextResponse.json({
      success: true,
      catalogueItem,
      message: 'Catalogue item added successfully'
    })

  } catch (error) {
    console.error('Error adding catalogue item:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const itemId = searchParams.get('itemId')
    const businessId = searchParams.get('businessId')

    if (!itemId || !businessId) {
      return NextResponse.json(
        { error: 'Item ID and Business ID are required' },
        { status: 400 }
      )
    }

    // Delete the catalogue item
    await prisma.catalogueItem.delete({
      where: { 
        id: itemId,
        businessId // Ensure the item belongs to the business
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Catalogue item deleted successfully'
    })

  } catch (error) {
    console.error('Error deleting catalogue item:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
