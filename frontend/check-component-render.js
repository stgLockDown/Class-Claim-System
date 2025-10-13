// Simple script to check if React components are rendering
async function checkComponentRender() {
  try {
    console.log('Checking React component rendering...');
    
    // Try to access the main page
    const response = await fetch('https://5173-4eebd498-dc6c-482a-b4c7-dc344c9e7813.proxy.daytona.works');
    const html = await response.text();
    
    // Check if React app is being served
    if (html.includes('id="root"') && html.includes('/src/main.jsx')) {
      console.log('✅ React app is being served correctly');
      
      // Check if it includes our Login component structure
      if (html.includes('ClassReschedule') || html.includes('Quick Login')) {
        console.log('✅ Login component appears to be rendering');
      } else {
        console.log('⚠️ Login component may not be rendering correctly');
      }
    } else {
      console.log('❌ React app is not being served properly');
    }
    
    return html;
  } catch (error) {
    console.log('❌ Error checking React rendering:', error.message);
  }
}

checkComponentRender();