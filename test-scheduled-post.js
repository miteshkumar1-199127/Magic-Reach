// Test script to create a scheduled post and verify schedule creation
// Using built-in fetch (Node.js 18+)

async function testScheduledPost() {
  try {
    console.log('Creating a test scheduled post...');
    
    // Create a scheduled post for tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(14, 30, 0, 0); // 2:30 PM tomorrow
    
    const postData = {
      title: 'Test Scheduled Post',
      caption: 'This is a test scheduled post to verify the scheduling functionality works correctly.',
      platforms: ['instagram', 'facebook'],
      status: 'scheduled',
      scheduledAt: tomorrow.toISOString(),
      businessId: 'demo-business-id'
    };
    
    const response = await fetch('http://localhost:3001/api/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(postData)
    });
    
    const result = await response.json();
    
    if (response.ok) {
      console.log('✅ Post created successfully:', result.post.id);
      console.log('📅 Scheduled for:', result.post.scheduledAt);
      
      // Now check if schedule entries were created
      console.log('\nChecking scheduler API for upcoming posts...');
      
      const schedulerResponse = await fetch('http://localhost:3001/api/scheduler');
      const schedulerData = await schedulerResponse.json();
      
      console.log('📋 Scheduler response:', JSON.stringify(schedulerData, null, 2));
      
      if (schedulerData.data.upcomingSchedules.length > 0) {
        console.log('✅ Schedule entries created successfully!');
        console.log(`Found ${schedulerData.data.upcomingSchedules.length} upcoming posts`);
      } else {
        console.log('❌ No schedule entries found - there may be an issue with schedule creation');
      }
      
    } else {
      console.error('❌ Failed to create post:', result.error);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testScheduledPost();
