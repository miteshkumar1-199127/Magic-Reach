const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function clearDatabase() {
  try {
    console.log('🗑️  Clearing database...')
    
    // Delete in order to respect foreign key constraints
    console.log('Deleting schedules...')
    await prisma.schedule.deleteMany({})
    
    console.log('Deleting posts...')
    await prisma.post.deleteMany({})
    
    console.log('Deleting businesses...')
    await prisma.business.deleteMany({})
    
    console.log('Deleting accounts...')
    await prisma.account.deleteMany({})
    
    console.log('Deleting sessions...')
    await prisma.session.deleteMany({})
    
    console.log('Deleting users...')
    await prisma.user.deleteMany({})
    
    console.log('✅ Database cleared successfully!')
    console.log('📝 All user data, posts, schedules, and businesses have been removed.')
    console.log('')
    console.log('🚨 IMPORTANT: To complete the reset, you need to clear browser data:')
    console.log('   1. Open your browser\'s Developer Tools (F12)')
    console.log('   2. Go to Application/Storage tab')
    console.log('   3. Clear all cookies for localhost')
    console.log('   4. Clear localStorage and sessionStorage')
    console.log('   5. Or simply open an incognito/private window')
    console.log('')
    console.log('🔄 After clearing browser data, you can test with fresh user accounts.')
    
  } catch (error) {
    console.error('❌ Error clearing database:', error)
  } finally {
    await prisma.$disconnect()
  }
}

clearDatabase()
