// Test script to demonstrate personalization features
const fetch = require('node-fetch');

async function testPersonalization() {
  console.log('🧪 Testing Personalization Features\n');

  // Test 1: Generic ideas (no business ID)
  console.log('1️⃣ Testing Generic Ideas (No Business Data)');
  try {
    const response1 = await fetch('http://localhost:3000/api/ai/ideas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category: 'restaurant' })
    });
    
    const data1 = await response1.json();
    console.log('✅ Generic Response:');
    console.log(`   Personalized: ${data1.personalized}`);
    console.log(`   Time Context: ${data1.timeContext?.dayName} ${data1.timeContext?.timeOfDay}`);
    console.log(`   Ideas Count: ${data1.ideas?.length || 0}`);
    if (data1.ideas?.[0]) {
      console.log(`   Sample Title: "${data1.ideas[0].title}"`);
    }
    console.log('');
  } catch (error) {
    console.log('❌ Error testing generic ideas:', error.message);
  }

  // Test 2: Create a mock business with catalogue
  console.log('2️⃣ Testing Business Creation with Catalogue');
  try {
    const businessData = {
      name: 'Mario\'s Pizza Palace',
      industry: 'Restaurant/Food Service',
      description: 'Authentic Italian pizza restaurant serving fresh, handmade pizzas with traditional recipes.',
      targetAudience: 'Pizza lovers, families, young professionals aged 25-45',
      socialGoals: ['Increase brand awareness', 'Drive website traffic'],
      contentTypes: ['Product photos', 'Behind-the-scenes'],
      catalogueItems: [
        {
          name: 'Margherita Pizza',
          description: 'Classic pizza with fresh mozzarella, tomatoes, and basil',
          category: 'Pizza',
          price: 18.99
        },
        {
          name: 'Pepperoni Supreme',
          description: 'Loaded with premium pepperoni and extra cheese',
          category: 'Pizza',
          price: 22.99
        },
        {
          name: 'Tiramisu',
          description: 'Traditional Italian dessert with coffee and mascarpone',
          category: 'Dessert',
          price: 8.99
        }
      ]
    };

    const response2 = await fetch('http://localhost:3000/api/business', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(businessData)
    });
    
    const businessResult = await response2.json();
    console.log('✅ Business Created:');
    console.log(`   Business ID: ${businessResult.business?.id}`);
    console.log(`   Name: ${businessResult.business?.name}`);
    console.log('');

    // Test 3: Personalized ideas with business ID
    if (businessResult.business?.id) {
      console.log('3️⃣ Testing Personalized Ideas (With Business Data)');
      
      const response3 = await fetch('http://localhost:3000/api/ai/ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          category: 'restaurant',
          businessId: businessResult.business.id
        })
      });
      
      const data3 = await response3.json();
      console.log('✅ Personalized Response:');
      console.log(`   Personalized: ${data3.personalized}`);
      console.log(`   Time Context: ${data3.timeContext?.dayName} ${data3.timeContext?.timeOfDay}`);
      console.log(`   Ideas Count: ${data3.ideas?.length || 0}`);
      
      if (data3.ideas) {
        data3.ideas.forEach((idea, index) => {
          console.log(`   Idea ${index + 1}: "${idea.title}"`);
          console.log(`   Caption Preview: "${idea.caption.substring(0, 100)}..."`);
          console.log('');
        });
      }
    }

  } catch (error) {
    console.log('❌ Error testing personalized ideas:', error.message);
  }

  console.log('🎉 Personalization test completed!');
  console.log('\n📋 Summary:');
  console.log('- Generic ideas use predefined templates');
  console.log('- Personalized ideas use actual business name, products, and context');
  console.log('- Time-based content adapts to current day/time');
  console.log('- Catalogue items are featured in product spotlights');
}

// Run the test
testPersonalization().catch(console.error);
