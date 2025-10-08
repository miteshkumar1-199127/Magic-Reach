// Test script to verify the business registration redirect flow
const puppeteer = require('puppeteer');

async function testRedirectFlow() {
  console.log('🚀 Testing business registration redirect flow...');
  
  const browser = await puppeteer.launch({ 
    headless: false,
    defaultViewport: { width: 1200, height: 800 }
  });
  
  try {
    const page = await browser.newPage();
    
    // Navigate to onboarding page
    console.log('📝 Navigating to onboarding page...');
    await page.goto('http://localhost:3000/onboard', { waitUntil: 'networkidle0' });
    
    // Fill out the form quickly
    console.log('✏️ Filling out business information...');
    
    // Step 1: Business basics
    await page.type('input[placeholder="Enter your business name"]', 'Test Business');
    await page.select('select', 'Technology');
    await page.click('button:contains("Next")');
    
    // Wait for step 2
    await page.waitForSelector('textarea[placeholder*="Describe what your business does"]');
    
    // Step 2: Business details
    await page.type('textarea[placeholder*="Describe what your business does"]', 'A test business for testing purposes');
    await page.type('textarea[placeholder*="Describe your ideal customers"]', 'Tech-savvy individuals');
    await page.click('button:contains("Next")');
    
    // Wait for step 3
    await page.waitForSelector('input[type="checkbox"]');
    
    // Step 3: Social goals
    await page.click('input[type="checkbox"]'); // Select first goal
    await page.click('button:contains("Next")');
    
    // Wait for step 4
    await page.waitForSelector('input[type="checkbox"]');
    
    // Step 4: Content types
    await page.click('input[type="checkbox"]'); // Select first content type
    
    // Complete setup and test redirect
    console.log('🎯 Completing setup and testing redirect...');
    await page.click('button:contains("Complete Setup")');
    
    // Wait for redirect to sign-in page
    await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 10000 });
    
    const currentUrl = page.url();
    console.log('🔗 Current URL after redirect:', currentUrl);
    
    if (currentUrl.includes('/auth/signin')) {
      console.log('✅ SUCCESS: Redirect to sign-in page works!');
      
      // Check for post-registration message
      const hasSuccessMessage = await page.$('.bg-green-50');
      if (hasSuccessMessage) {
        console.log('✅ SUCCESS: Post-registration success message is displayed!');
      } else {
        console.log('⚠️  WARNING: Post-registration success message not found');
      }
    } else {
      console.log('❌ FAILED: Did not redirect to sign-in page');
      console.log('   Expected: /auth/signin');
      console.log('   Actual:', currentUrl);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    await browser.close();
  }
}

// Run the test
testRedirectFlow().catch(console.error);
