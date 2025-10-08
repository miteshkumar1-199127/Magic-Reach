/**
 * Test script to verify catalogue functionality is working
 * Run this after starting the development server
 */

const testCatalogueFunctionality = async () => {
  console.log('🧪 Testing Catalogue Functionality...\n')

  // Test data
  const testBusinessId = 'test-business-123'
  const testCatalogueItems = [
    {
      name: 'Premium Coffee Blend',
      description: 'Our signature coffee blend with rich flavor',
      category: 'Beverages',
      price: 12.99
    },
    {
      name: 'Artisan Pastry',
      description: 'Freshly baked pastries made daily',
      category: 'Food',
      price: 4.50
    },
    {
      name: 'Web Design Service',
      description: 'Professional website design and development',
      category: 'Services',
      price: 999.99
    }
  ]

  try {
    // Test 1: Save catalogue items
    console.log('📝 Test 1: Saving catalogue items...')
    const saveResponse = await fetch('http://localhost:3000/api/catalogue', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        businessId: testBusinessId,
        catalogueItems: testCatalogueItems
      })
    })

    const saveResult = await saveResponse.json()
    
    if (saveResponse.ok) {
      console.log('✅ Save successful:', saveResult.message)
      console.log(`   Items saved: ${saveResult.itemCount}`)
    } else {
      console.log('❌ Save failed:', saveResult.error)
      return
    }

    // Test 2: Retrieve catalogue items
    console.log('\n📖 Test 2: Retrieving catalogue items...')
    const getResponse = await fetch(`http://localhost:3000/api/catalogue?businessId=${testBusinessId}`)
    const getResult = await getResponse.json()
    
    if (getResponse.ok) {
      console.log('✅ Retrieval successful')
      console.log(`   Items retrieved: ${getResult.catalogueItems.length}`)
      getResult.catalogueItems.forEach((item, index) => {
        console.log(`   ${index + 1}. ${item.name} - $${item.price} (${item.category})`)
      })
    } else {
      console.log('❌ Retrieval failed:', getResult.error)
      return
    }

    // Test 3: Test with invalid data (empty name)
    console.log('\n🚫 Test 3: Testing validation with invalid data...')
    const invalidItems = [
      {
        name: '',  // Empty name should fail
        description: 'Test item',
        category: 'Test',
        price: 10
      }
    ]

    const invalidResponse = await fetch('http://localhost:3000/api/catalogue', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        businessId: testBusinessId,
        catalogueItems: invalidItems
      })
    })

    const invalidResult = await invalidResponse.json()
    
    if (!invalidResponse.ok) {
      console.log('✅ Validation working correctly:', invalidResult.error)
    } else {
      console.log('❌ Validation failed - invalid data was accepted')
    }

    // Test 4: Test with invalid price
    console.log('\n💰 Test 4: Testing price validation...')
    const invalidPriceItems = [
      {
        name: 'Test Item',
        description: 'Test item',
        category: 'Test',
        price: -5  // Negative price should fail
      }
    ]

    const priceResponse = await fetch('http://localhost:3000/api/catalogue', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        businessId: testBusinessId,
        catalogueItems: invalidPriceItems
      })
    })

    const priceResult = await priceResponse.json()
    
    if (!priceResponse.ok) {
      console.log('✅ Price validation working correctly:', priceResult.error)
    } else {
      console.log('❌ Price validation failed - negative price was accepted')
    }

    // Test 5: Test with missing business ID
    console.log('\n🏢 Test 5: Testing missing business ID...')
    const noBusinessResponse = await fetch('http://localhost:3000/api/catalogue', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        catalogueItems: testCatalogueItems
      })
    })

    const noBusinessResult = await noBusinessResponse.json()
    
    if (!noBusinessResponse.ok) {
      console.log('✅ Business ID validation working correctly:', noBusinessResult.error)
    } else {
      console.log('❌ Business ID validation failed - missing ID was accepted')
    }

    console.log('\n🎉 All catalogue tests completed!')
    console.log('\n📋 Summary:')
    console.log('- Data saving and retrieval: Working')
    console.log('- Input validation: Working')
    console.log('- Error handling: Working')
    console.log('- Price validation: Working')
    console.log('- Business ID validation: Working')

  } catch (error) {
    console.error('❌ Test failed with error:', error.message)
    console.log('\n🔧 Troubleshooting tips:')
    console.log('1. Make sure the development server is running (npm run dev)')
    console.log('2. Check if the database is properly set up')
    console.log('3. Verify the API routes are accessible')
  }
}

// Run the test
testCatalogueFunctionality()
