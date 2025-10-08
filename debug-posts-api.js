const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function debugPostsAPI() {
  console.log('🔍 Debugging Posts API...')
  
  try {
    // Test 1: Check if we can connect to database
    console.log('1. Testing database connection...')
    await prisma.$connect()
    console.log('✅ Database connection successful')
    
    // Test 2: Check Business model structure
    console.log('2. Testing Business model...')
    const businesses = await prisma.business.findMany({
      take: 1,
      select: {
        id: true,
        name: true,
        industry: true // This should work if schema is updated
      }
    })
    console.log('✅ Business model query successful:', businesses)
    
    // Test 3: Try to create a test post
    console.log('3. Testing Post creation...')
    
    // First, create a test business if none exists
    let testBusiness
    if (businesses.length === 0) {
      testBusiness = await prisma.business.create({
        data: {
          name: 'Test Business',
          industry: 'Technology',
          description: 'Test business for debugging',
          socialGoals: JSON.stringify(['Test goal']),
          targetAudience: 'Test audience',
          contentTypes: JSON.stringify(['Test content'])
        }
      })
      console.log('✅ Test business created:', testBusiness.id)
    } else {
      testBusiness = businesses[0]
      console.log('✅ Using existing business:', testBusiness.id)
    }
    
    // Now try to create a post
    const testPost = await prisma.post.create({
      data: {
        title: 'Test Post',
        caption: 'This is a test post',
        platforms: JSON.stringify(['instagram']),
        status: 'published',
        publishedAt: new Date(),
        businessId: testBusiness.id
      }
    })
    console.log('✅ Test post created successfully:', testPost.id)
    
    // Test 4: Try the problematic query from the API
    console.log('4. Testing the API query...')
    const posts = await prisma.post.findMany({
      where: { businessId: testBusiness.id },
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
      }
    })
    console.log('✅ API query successful:', posts.length, 'posts found')
    
    // Clean up test data
    await prisma.post.delete({ where: { id: testPost.id } })
    if (businesses.length === 0) {
      await prisma.business.delete({ where: { id: testBusiness.id } })
    }
    console.log('✅ Test data cleaned up')
    
    console.log('🎉 All tests passed! The Posts API should work now.')
    
  } catch (error) {
    console.error('❌ Error during debugging:', error.message)
    console.error('Full error:', error)
    
    if (error.code === 'P2021') {
      console.log('💡 The table does not exist - run: npx prisma db push')
    } else if (error.message.includes('Unknown argument')) {
      console.log('💡 Schema field mismatch - run: npx prisma generate && npx prisma db push')
    } else if (error.message.includes('industry')) {
      console.log('💡 The "industry" field is not recognized - Prisma client needs regeneration')
    }
  } finally {
    await prisma.$disconnect()
  }
}

debugPostsAPI()
