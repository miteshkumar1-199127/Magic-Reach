const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function testPostsFix() {
  try {
    console.log('=== TESTING POSTS FIX ===\n')
    
    // 1. Get the real user (Mitesh)
    const realUser = await prisma.user.findUnique({
      where: { email: 'mk@gmail.com' },
      include: {
        businesses: true
      }
    })
    
    if (!realUser) {
      console.log('Real user not found!')
      return
    }
    
    console.log(`1. REAL USER: ${realUser.name} (${realUser.email})`)
    console.log(`   User ID: ${realUser.id}`)
    console.log(`   Businesses: ${realUser.businesses.length}`)
    
    if (realUser.businesses.length > 0) {
      console.log(`   Business: ${realUser.businesses[0].name} (ID: ${realUser.businesses[0].id})`)
    }
    
    // 2. Create a test post using the API logic
    console.log('\n2. CREATING TEST POST...')
    
    const testPostData = {
      title: 'Test Post - Fixed Business Association',
      caption: 'This post should be associated with the correct user business.',
      platforms: ['instagram', 'facebook'],
      status: 'published',
      businessId: realUser.businesses.length > 0 ? realUser.businesses[0].id : realUser.id
    }
    
    console.log(`   Using business ID: ${testPostData.businessId}`)
    
    // Simulate the API call
    const response = await fetch('http://localhost:3000/api/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testPostData)
    })
    
    if (response.ok) {
      const result = await response.json()
      console.log('   ✅ Post created successfully!')
      console.log(`   Post ID: ${result.post.id}`)
    } else {
      const error = await response.json()
      console.log('   ❌ Failed to create post:', error.error)
    }
    
    // 3. Check posts for the real user
    console.log('\n3. CHECKING POSTS FOR REAL USER...')
    
    const userPosts = await prisma.post.findMany({
      where: {
        businessId: {
          in: realUser.businesses.map(b => b.id)
        }
      },
      include: {
        business: {
          select: {
            name: true,
            userId: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })
    
    console.log(`   Found ${userPosts.length} posts for real user:`)
    userPosts.forEach((post, index) => {
      console.log(`   ${index + 1}. "${post.title}" (${post.status})`)
      console.log(`      Business: ${post.business.name}`)
      console.log(`      Created: ${post.createdAt}`)
    })
    
    // 4. Test the dashboard API call
    console.log('\n4. TESTING DASHBOARD API CALL...')
    
    const dashboardResponse = await fetch(`http://localhost:3000/api/posts?userId=${realUser.id}&limit=5`)
    
    if (dashboardResponse.ok) {
      const dashboardData = await dashboardResponse.json()
      console.log(`   ✅ Dashboard API returned ${dashboardData.posts.length} posts`)
      dashboardData.posts.forEach((post, index) => {
        console.log(`   ${index + 1}. "${post.title}" (${post.status})`)
      })
    } else {
      console.log('   ❌ Dashboard API failed')
    }
    
  } catch (error) {
    console.error('Error testing posts fix:', error)
  } finally {
    await prisma.$disconnect()
  }
}

testPostsFix()
