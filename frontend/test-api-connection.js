// Test API connection from frontend
async function testAPIConnection() {
  try {
    console.log('Testing API connection from frontend...');
    
    // Test the health endpoint
    const healthResponse = await fetch('https://3001-4eebd498-dc6c-482a-b4c7-dc344c9e7813.proxy.daytona.works/api/health');
    const healthData = await healthResponse.json();
    
    console.log('Health check response:', healthData);
    
    // Test the students endpoint
    const studentsResponse = await fetch('https://3001-4eebd498-dc6c-482a-b4c7-dc344c9e7813.proxy.daytona.works/api/students');
    const studentsData = await studentsResponse.json();
    
    console.log('Students data retrieved:', studentsData.length);
    
    // Test the instructors endpoint
    const instructorsResponse = await fetch('https://3001-4eebd498-dc6c-482a-b4c7-dc344c9e7813.proxy.daytona.works/api/instructors');
    const instructorsData = await instructorsResponse.json();
    
    console.log('Instructors data retrieved:', instructorsData.length);
    
    return {
      success: true,
      health: healthData,
      students: studentsData,
      instructors: instructorsData
    };
  } catch (error) {
    console.log('API connection test failed:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

testAPIConnection();