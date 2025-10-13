// Simple test script to check API connection
async function testConnection() {
  try {
    console.log('Testing connection to backend API...');
    
    const response = await fetch('https://3001-4eebd498-dc6c-482a-b4c7-dc344c9e7813.proxy.daytona.works/api/health');
    const data = await response.json();
    
    console.log('Health check response:', data);
    
    if (data.status === 'ok') {
      console.log('✅ API connection successful!');
    } else {
      console.log('❌ Unexpected health check response');
    }
  } catch (error) {
    console.log('❌ API connection failed:', error.message);
  }
}

testConnection();