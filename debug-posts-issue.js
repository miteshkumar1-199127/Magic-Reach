const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function debugPostsIssue() {
  try {
    console.log('=== DEBUGGING POSTS ISSUE ===\n')
    
    // 1. Check all users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        businesses: {
          select: {
            id: true,
            name: true,
            _count: {
              select: {
                posts: true
              }
            }
          }
        }
      }
    })
    
    console.log('1. USERS AND THEIR BUSINESSES:')
    users.forEach(user => {
      console.log(`User: ${user.name} (${user.email}) - ID: ${user.id}`)
      if (user.businesses.length > 0) {
        user.businesses.forEach(business => {
          console.log(`  └─ Business: ${business.name} (ID: ${business.id}) - Posts: ${business._count.posts}`)
        })
      } else {
        console.log('  └─ No businesses found')
      }
    })
    
    // 2. Check all posts
    const posts = await prisma.post.findMany({
      select: {
        id: true,
        title: true,
        status: true,
        businessId: true,
        createdAt: true,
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
    
    console.log('\n2. ALL POSTS:')
    if (posts.length === 0) {
      console.log('No posts found in database')
    } else {
      posts.forEach(post => {
        console.log(`Post: "${post.title}" (${post.status}) - Business: ${post.business?.name || 'Unknown'} - Created: ${post.createdAt}`)
        console.log(`  └─ Post ID: ${post.id}, Business ID: ${post.businessId}, User ID: ${post.business?.userId || 'Unknown'}`)
      })
    }
    
    // 3. Check businesses without users
    const orphanBusinesses = await prisma.business.findMany({
      where: {
        user: null
      },
      select: {
        id: true,
        name: true,
        userId: true
      }
    })
    
    console.log('\n3. ORPHAN BUSINESSES (businesses without valid users):')
    if (orphanBusinesses.length === 0) {
      console.log('No orphan businesses found')
    } else {
      orphanBusinesses.forEach(business => {
        console.log(`Business: ${business.name} (ID: ${business.id}) - User ID: ${business.userId}`)
      })
    }
    
    // 4. Test the posts API logic
    console.log('\n4. TESTING POSTS API LOGIC:')
    
    // Test with each user
    for (const user of users) {
      console.log(`\nTesting for user: ${user.email} (ID: ${user.id})`)
      
      // Find posts through user's businesses (same logic as API)
      const userBusinesses = await prisma.business.findMany({
        where: { userId: user.id },
        select: { id: true }
      })
      
      console.log(`  User has ${userBusinesses.length} businesses`)
      
      if (userBusinesses.length > 0) {
        const userPosts = await prisma.post.findMany({
          where: {
            businessId: {
              in: userBusinesses.map(b => b.id)
            }
          },
          select: {
            id: true,
            title: true,
            status: true
          },
          orderBy: {
            createdAt: 'desc'
          },
          take: 5
        })
        
        console.log(`  Found ${userPosts.length} posts for this user:`)
        userPosts.forEach(post => {
          console.log(`    - "${post.title}" (${post.status})`)
        })
      } else {
        console.log('  No businesses found, so no posts will be returned')
      }
    }
    
  } catch (error) {
    console.error('Error debugging posts issue:', error)
  } finally {
    await prisma.$disconnect()
  }
}

debugPostsIssue()
