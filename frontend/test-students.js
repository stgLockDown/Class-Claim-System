// Simple test script to check students API endpoint
async function testStudents() {
  try {
    console.log('Testing students endpoint...');
    
    const response = await fetch('https://3001-4eebd498-dc6c-482a-b4c7-dc344c9e7813.proxy.daytona.works/api/students');
    const data = await response.json();
    
    console.log('Students response:', data);
    console.log('Number of students:', data.length);
    
    if (data.length > 0) {
      console.log('✅ Students endpoint working!');
    } else {
      console.log('❌ No students data returned');
    }
  } catch (error) {
    console.log('❌ Students endpoint failed:', error.message);
  }
}

testStudents();