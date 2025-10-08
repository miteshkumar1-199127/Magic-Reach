const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function testOnboarding() {
  console.log('🧪 Testing onboarding functionality...')
  
  try {
    // Test data that matches the onboarding form
    const testBusinessData = {
      name: 'Test Business',
      industry: 'Restaurant/Food Service',
      description: 'A test restaurant for onboarding verification',
      website: 'https://test-restaurant.com',
      socialGoals: JSON.stringify(['Increase brand awareness', 'Drive website traffic']),
      targetAudience: 'Food lovers aged 25-45 in urban areas',
      contentTypes: JSON.stringify(['Product photos', 'Behind-the-scenes'])
    }

    console.log('📝 Creating business profile with test data...')
    
    // Attempt to create a business record
    const business = await prisma.business.create({
      data: {
        ...testBusinessData,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    })

    console.log('✅ Business profile created successfully!')
    console.log('📊 Business details:', {
      id: business.id,
      name: business.name,
      industry: business.industry,
      socialGoals: JSON.parse(business.socialGoals),
      contentTypes: JSON.parse(business.contentTypes)
    })

    // Clean up - delete the test record
    await prisma.business.delete({
      where: { id: business.id }
    })
    
    console.log('🧹 Test record cleaned up')
    console.log('🎉 Onboarding functionality is working correctly!')
    
  } catch (error) {
    console.error('❌ Onboarding test failed:', error.message)
    
    if (error.code === 'P2002') {
      console.log('💡 This might be a unique constraint violation')
    } else if (error.code === 'P2021') {
      console.log('💡 The table does not exist - database needs to be migrated')
    } else if (error.message.includes('Unknown argument')) {
      console.log('💡 Schema mismatch - some fields might not exist in the database')
    }
    
    console.log('\n🔧 Suggested fixes:')
    console.log('1. Run: npx prisma generate')
    console.log('2. Run: npx prisma db push')
    console.log('3. Check if all required fields are present in the schema')
  } finally {
    await prisma.$disconnect()
  }
}

testOnboarding()
