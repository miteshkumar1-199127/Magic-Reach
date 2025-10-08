const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function testCatalogueFunctionality() {
  console.log('🧪 Testing Catalogue Functionality...\n')

  try {
    // Test 1: Check if CatalogueItem table exists and is accessible
    console.log('1. Testing database schema...')
    const catalogueItems = await prisma.catalogueItem.findMany()
    console.log(`✅ CatalogueItem table accessible. Found ${catalogueItems.length} existing items.\n`)

    // Test 2: Check if Business table has required fields
    console.log('2. Testing business table structure...')
    const businesses = await prisma.business.findMany({
      select: {
        id: true,
        name: true,
        catalogue: true,
        catalogueItems: true
      }
    })
    console.log(`✅ Business table accessible. Found ${businesses.length} businesses.\n`)

    // Test 3: Create a test business if none exists
    let testBusinessId = null
    if (businesses.length === 0) {
      console.log('3. Creating test business...')
      const testBusiness = await prisma.business.create({
        data: {
          id: 'test-business-id',
          name: 'Test Business',
          industry: 'Technology',
          description: 'Test business for catalogue functionality',
          socialGoals: '["increase_sales"]',
          targetAudience: 'Tech enthusiasts',
          contentTypes: '["educational"]',
          userId: 'test-user-id'
        }
      })
      testBusinessId = testBusiness.id
      console.log(`✅ Test business created with ID: ${testBusinessId}\n`)
    } else {
      testBusinessId = businesses[0].id
      console.log(`✅ Using existing business with ID: ${testBusinessId}\n`)
    }

    // Test 4: Test POST endpoint (add single item)
    console.log('4. Testing POST endpoint (add single item)...')
    const testItem = {
      businessId: testBusinessId,
      name: 'Test Product',
      description: 'A test product for validation',
      category: 'Test Category',
      price: 29.99
    }

    const postResponse = await fetch('http://localhost:3000/api/catalogue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testItem)
    })

    if (postResponse.ok) {
      const postResult = await postResponse.json()
      console.log('✅ POST endpoint working:', postResult.message)
    } else {
      const postError = await postResponse.json()
      console.log('❌ POST endpoint error:', postError.error)
    }
    console.log('')

    // Test 5: Test PUT endpoint (bulk update)
    console.log('5. Testing PUT endpoint (bulk update)...')
    const bulkItems = [
      {
        name: 'Bulk Item 1',
        description: 'First bulk test item',
        category: 'Bulk Category',
        price: 19.99
      },
      {
        name: 'Bulk Item 2',
        description: 'Second bulk test item',
        category: 'Bulk Category',
        price: 39.99
      }
    ]

    const putResponse = await fetch('http://localhost:3000/api/catalogue', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        businessId: testBusinessId, 
        catalogueItems: bulkItems 
      })
    })

    if (putResponse.ok) {
      const putResult = await putResponse.json()
      console.log('✅ PUT endpoint working:', putResult.message)
      console.log(`   Items saved: ${putResult.itemCount}`)
    } else {
      const putError = await putResponse.json()
      console.log('❌ PUT endpoint error:', putError.error)
    }
    console.log('')

    // Test 6: Test GET endpoint
    console.log('6. Testing GET endpoint...')
    const getResponse = await fetch(`http://localhost:3000/api/catalogue?businessId=${testBusinessId}`)
    
    if (getResponse.ok) {
      const getResult = await getResponse.json()
      console.log('✅ GET endpoint working')
      console.log(`   Retrieved ${getResult.catalogueItems.length} items:`)
      getResult.catalogueItems.forEach((item, index) => {
        console.log(`   ${index + 1}. ${item.name} - $${item.price || 0}`)
      })
    } else {
      const getError = await getResponse.json()
      console.log('❌ GET endpoint error:', getError.error)
    }
    console.log('')

    // Test 7: Test validation errors
    console.log('7. Testing validation errors...')
    
    // Test missing businessId
    const invalidResponse1 = await fetch('http://localhost:3000/api/catalogue', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ catalogueItems: [] })
    })
    
    if (!invalidResponse1.ok) {
      const error1 = await invalidResponse1.json()
      console.log('✅ Missing businessId validation working:', error1.error)
    }

    // Test invalid price
    const invalidResponse2 = await fetch('http://localhost:3000/api/catalogue', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        businessId: testBusinessId,
        catalogueItems: [{ name: 'Test', price: 'invalid' }]
      })
    })
    
    if (!invalidResponse2.ok) {
      const error2 = await invalidResponse2.json()
      console.log('✅ Invalid price validation working:', error2.error)
    }

    // Test empty name
    const invalidResponse3 = await fetch('http://localhost:3000/api/catalogue', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        businessId: testBusinessId,
        catalogueItems: [{ name: '', description: 'test' }]
      })
    })
    
    if (!invalidResponse3.ok) {
      const error3 = await invalidResponse3.json()
      console.log('✅ Empty name validation working:', error3.error)
    }
    console.log('')

    // Test 8: Check final database state
    console.log('8. Checking final database state...')
    const finalItems = await prisma.catalogueItem.findMany({
      where: { businessId: testBusinessId },
      orderBy: { createdAt: 'desc' }
    })
    
    console.log(`✅ Database contains ${finalItems.length} items for test business:`)
    finalItems.forEach((item, index) => {
      console.log(`   ${index + 1}. ${item.name} - $${item.price || 0} (${item.category || 'No category'})`)
    })

    console.log('\n🎉 Catalogue functionality test completed!')

  } catch (error) {
    console.error('❌ Test failed with error:', error)
    
    // Check if it's a database connection issue
    if (error.code === 'P1001') {
      console.log('\n💡 Database connection issue. Make sure:')
      console.log('   1. The database file exists')
      console.log('   2. Run: npx prisma generate')
      console.log('   3. Run: npx prisma db push')
    }
    
    // Check if it's a table missing issue
    if (error.code === 'P2021') {
      console.log('\n💡 Table missing issue. Run:')
      console.log('   npx prisma db push')
    }
  } finally {
    await prisma.$disconnect()
  }
}

// Run the test
testCatalogueFunctionality()
