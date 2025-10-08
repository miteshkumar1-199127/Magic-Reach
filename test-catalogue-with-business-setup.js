const puppeteer = require('puppeteer');

async function testCatalogueWithBusinessSetup() {
  console.log('🧪 Testing Catalogue with Business Setup...\n');

  const browser = await puppeteer.launch({ 
    headless: false,
    defaultViewport: { width: 1200, height: 800 }
  });
  
  try {
    const page = await browser.newPage();
    
    // Navigate to the catalogue page
    console.log('1. Navigating to catalogue page...');
    await page.goto('http://localhost:3001/dashboard/catalogue');
    
    // Set up business data in localStorage
    console.log('2. Setting up business data in localStorage...');
    await page.evaluate(() => {
      const businessData = {
        id: 'test-business-123',
        name: 'Test Restaurant',
        industry: 'Restaurant/Food Service',
        description: 'A test restaurant for catalogue testing',
        socialGoals: '["increase_sales", "brand_awareness"]',
        targetAudience: 'Food lovers and local community',
        contentTypes: '["promotional", "educational"]',
        catalogue: '[]'
      };
      
      localStorage.setItem('businessId', businessData.id);
      localStorage.setItem('businessData', JSON.stringify(businessData));
      
      console.log('Business data set:', businessData);
    });
    
    // Reload the page to pick up the business data
    console.log('3. Reloading page to apply business data...');
    await page.reload();
    await page.waitForTimeout(2000);
    
    // Check if the page loaded correctly
    const pageTitle = await page.$eval('h1', el => el.textContent);
    console.log('✅ Page loaded:', pageTitle);
    
    // Look for the "Add Item" button
    const addItemButton = await page.$('button:contains("Add Item"), button:contains("Add Your First Item")');
    if (addItemButton) {
      console.log('4. Found Add Item button, clicking...');
      await addItemButton.click();
      await page.waitForTimeout(1000);
      
      // Fill in the form
      console.log('5. Filling in catalogue item form...');
      
      // Fill product name
      const nameInput = await page.$('input[placeholder*="Margherita Pizza"], input[placeholder*="product"], input[placeholder*="service"]');
      if (nameInput) {
        await nameInput.type('Margherita Pizza');
        console.log('   ✅ Product name filled');
      }
      
      // Fill category
      const categoryInput = await page.$('input[placeholder*="Food"], input[placeholder*="category"]');
      if (categoryInput) {
        await categoryInput.type('Pizza');
        console.log('   ✅ Category filled');
      }
      
      // Fill description
      const descriptionInput = await page.$('textarea[placeholder*="description"]');
      if (descriptionInput) {
        await descriptionInput.type('Classic Italian pizza with fresh mozzarella, tomato sauce, and basil');
        console.log('   ✅ Description filled');
      }
      
      // Fill price
      const priceInput = await page.$('input[type="number"], input[placeholder*="0.00"]');
      if (priceInput) {
        await priceInput.type('15.99');
        console.log('   ✅ Price filled');
      }
      
      // Save the item
      console.log('6. Saving catalogue item...');
      const saveButton = await page.$('button:contains("Save Item"), button[type="submit"]');
      if (saveButton) {
        await saveButton.click();
        await page.waitForTimeout(2000);
        console.log('   ✅ Save button clicked');
        
        // Check for any error messages
        const errorMessages = await page.$$eval('[class*="error"], [class*="alert"]', elements => 
          elements.map(el => el.textContent).filter(text => text.toLowerCase().includes('error'))
        );
        
        if (errorMessages.length > 0) {
          console.log('❌ Error messages found:', errorMessages);
        } else {
          console.log('✅ No error messages detected');
        }
        
        // Check if item was added to the list
        const catalogueItems = await page.$$eval('[class*="catalogue"] h3, [class*="item"] h3', elements => 
          elements.map(el => el.textContent)
        );
        
        if (catalogueItems.some(item => item.includes('Margherita Pizza'))) {
          console.log('✅ Item successfully added to catalogue:', catalogueItems);
        } else {
          console.log('❌ Item not found in catalogue list');
        }
        
      } else {
        console.log('❌ Save button not found');
      }
      
    } else {
      console.log('❌ Add Item button not found');
    }
    
    // Take a screenshot for debugging
    await page.screenshot({ path: 'catalogue-test-result.png', fullPage: true });
    console.log('📸 Screenshot saved as catalogue-test-result.png');
    
    console.log('\n🎉 Catalogue test completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await browser.close();
  }
}

// Run the test
testCatalogueWithBusinessSetup();
