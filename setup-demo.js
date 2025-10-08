const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function setupDemo() {
  try {
    console.log('🔄 Setting up demo user and database...')

    // Create demo user
    const hashedPassword = await bcrypt.hash('demo123', 12)
    
    const demoUser = await prisma.user.upsert({
      where: { email: 'demo@example.com' },
      update: {},
      create: {
        email: 'demo@example.com',
        password: hashedPassword,
        name: 'Demo User'
      }
    })

    console.log('✅ Demo user created/updated:', demoUser.email)

    // Update any existing businesses without userId to belong to demo user
    // Note: This query will fail if userId is now required, so we'll handle it differently
    try {
      const orphanedBusinesses = await prisma.business.findMany({
        where: { userId: null }
      })

      if (orphanedBusinesses.length > 0) {
        await prisma.business.updateMany({
          where: { userId: null },
          data: { userId: demoUser.id }
        })
        console.log(`✅ Updated ${orphanedBusinesses.length} orphaned businesses to belong to demo user`)
      }
    } catch (error) {
      console.log('ℹ️  No orphaned businesses found (userId is now required)')
    }

    // Ensure demo business exists with proper user association
    const demoBusiness = await prisma.business.upsert({
      where: { id: 'demo-business-id' },
      update: {
        userId: demoUser.id // Ensure it belongs to demo user
      },
      create: {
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

    console.log('✅ Demo business created/updated:', demoBusiness.name)

    console.log('🎉 Demo setup complete!')
    console.log('📧 Demo credentials:')
    console.log('   Email: demo@example.com')
    console.log('   Password: demo123')

  } catch (error) {
    console.error('❌ Setup failed:', error)
  } finally {
    await prisma.$disconnect()
  }
}

setupDemo()
