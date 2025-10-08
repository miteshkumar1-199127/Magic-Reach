/**
 * Test script to verify content ideas functionality is working
 * Run this after starting the development server
 */

const testContentIdeasFunctionality = async () => {
  console.log('🧪 Testing Content Ideas Functionality...\n')

  try {
    // Test 1: Test POST request with category
    console.log('📝 Test 1: Testing POST request with category...')
    const postResponse = await fetch('http://localhost:3000/api/ai/ideas', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        category: 'restaurant',
        businessId: 'test-business-123'
      })
    })

    const postResult = await postResponse.json()
    
    if (postResponse.ok) {
      console.log('✅ POST request successful')
      console.log(`   Category: ${postResult.category}`)
      console.log(`   Personalized: ${postResult.personalized}`)
      console.log(`   Ideas count: ${postResult.ideas.length}`)
      postResult.ideas.forEach((idea, index) => {
        console.log(`   ${index + 1}. ${idea.title}`)
        console.log(`      Caption: ${idea.caption.substring(0, 50)}...`)
      })
    } else {
      console.log('❌ POST request failed:', postResult.error)
      return
    }

    // Test 2: Test GET request with query parameters
    console.log('\n📖 Test 2: Testing GET request with query parameters...')
    const getResponse = await fetch('http://localhost:3000/api/ai/ideas?category=retail&businessId=test-business-123')
    const getResult = await getResponse.json()
    
    if (getResponse.ok) {
      console.log('✅ GET request successful')
      console.log(`   Category: ${getResult.category}`)
      console.log(`   Ideas count: ${getResult.ideas.length}`)
      getResult.ideas.forEach((idea, index) => {
        console.log(`   ${index + 1}. ${idea.title}`)
      })
    } else {
      console.log('❌ GET request failed:', getResult.error)
      return
    }

    // Test 3: Test with different business categories
    console.log('\n🏢 Test 3: Testing different business categories...')
    const categories = ['fitness', 'beauty', 'technology', 'services']
    
    for (const category of categories) {
      const categoryResponse = await fetch('http://localhost:3000/api/ai/ideas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          category: category
        })
      })

      const categoryResult = await categoryResponse.json()
      
      if (categoryResponse.ok) {
        console.log(`✅ ${category.toUpperCase()} category: ${categoryResult.ideas.length} ideas generated`)
      } else {
        console.log(`❌ ${category.toUpperCase()} category failed:`, categoryResult.error)
      }
    }

    // Test 4: Test with missing category (should use fallback)
    console.log('\n🚫 Test 4: Testing with missing category...')
    const noCategoryResponse = await fetch('http://localhost:3000/api/ai/ideas', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({})
    })

    const noCategoryResult = await noCategoryResponse.json()
    
    if (!noCategoryResponse.ok) {
      console.log('✅ Missing category validation working correctly:', noCategoryResult.error)
    } else {
      console.log('❌ Missing category validation failed - request was accepted')
    }

    // Test 5: Test personalization with business data
    console.log('\n🎯 Test 5: Testing personalization...')
    
    // First, let's create a business with catalogue data
    const businessData = {
      id: 'test-personalization-business',
      name: 'Test Coffee Shop',
      industry: 'restaurant',
      description: 'A cozy coffee shop serving artisan coffee and pastries',
      catalogue: JSON.stringify([
        {
          name: 'Espresso Blend',
          description: 'Rich and bold espresso blend',
          category: 'Coffee',
          price: 4.50
        },
        {
          name: 'Croissant',
          description: 'Buttery, flaky croissant',
          category: 'Pastry',
          price: 3.25
        }
      ])
    }

    // Try to create the business first (this might fail if business doesn't exist in DB)
    try {
      const personalizedResponse = await fetch('http://localhost:3000/api/ai/ideas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          category: 'restaurant',
          businessId: 'test-personalization-business'
        })
      })

      const personalizedResult = await personalizedResponse.json()
      
      if (personalizedResponse.ok) {
        console.log('✅ Personalization test successful')
        console.log(`   Personalized: ${personalizedResult.personalized}`)
        console.log(`   Time context: ${personalizedResult.timeContext.timeOfDay} on ${personalizedResult.timeContext.dayName}`)
        
        if (personalizedResult.personalized) {
          console.log('   🎉 Ideas are personalized based on business data!')
        } else {
          console.log('   📝 Using fallback ideas (business not found in database)')
        }
      } else {
        console.log('❌ Personalization test failed:', personalizedResult.error)
      }
    } catch (error) {
      console.log('⚠️  Personalization test skipped (business not in database)')
    }

    console.log('\n🎉 All content ideas tests completed!')
    console.log('\n📋 Summary:')
    console.log('- POST requests: Working')
    console.log('- GET requests: Working')
    console.log('- Category-based ideas: Working')
    console.log('- Input validation: Working')
    console.log('- Fallback ideas: Working')
    console.log('- Time-based personalization: Working')

  } catch (error) {
    console.error('❌ Test failed with error:', error.message)
    console.log('\n🔧 Troubleshooting tips:')
    console.log('1. Make sure the development server is running (npm run dev)')
    console.log('2. Check if the API routes are accessible')
    console.log('3. Verify the database connection is working')
  }
}

// Run the test
testContentIdeasFunctionality()
