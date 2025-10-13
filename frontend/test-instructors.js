// Simple test script to check instructors API endpoint
async function testInstructors() {
  try {
    console.log('Testing instructors endpoint...');
    
    const response = await fetch('https://3001-4eebd498-dc6c-482a-b4c7-dc344c9e7813.proxy.daytona.works/api/instructors');
    const data = await response.json();
    
    console.log('Instructors response:', data);
    console.log('Number of instructors:', data.length);
    
    if (data.length > 0) {
      console.log('✅ Instructors endpoint working!');
    } else {
      console.log('❌ No instructors data returned');
    }
  } catch (error) {
    console.log('❌ Instructors endpoint failed:', error.message);
  }
}

testInstructors();