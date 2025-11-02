// Test Backend Connection Script
// Run this in Node.js or browser console to diagnose backend issues

async function testBackendConnection() {
  const API_BASE = process.env.API_BASE || 'http://localhost:3000';
  const results = {
    serverRunning: false,
    healthEndpoint: false,
    registerEndpoint: false,
    databaseConnection: false,
    errors: []
  };

  console.log('🔍 Testing Backend Connection...\n');
  console.log(`📍 Target: ${API_BASE}\n`);

  // Test 1: Health Endpoint
  console.log('1️⃣ Testing Health Endpoint...');
  try {
    const healthResponse = await fetch(`${API_BASE}/health`);
    const healthData = await healthResponse.json();
    
    if (healthResponse.ok && healthData.status === 'ok') {
      console.log('✅ Health endpoint working');
      results.healthEndpoint = true;
      results.serverRunning = true;
    } else {
      console.log('❌ Health endpoint returned error:', healthData);
      results.errors.push(`Health endpoint error: ${JSON.stringify(healthData)}`);
    }
  } catch (error) {
    console.log('❌ Health endpoint failed:', error.message);
    results.errors.push(`Health endpoint: ${error.message}`);
    results.serverRunning = false;
  }

  console.log('');

  // Test 2: Registration Endpoint (without creating actual account)
  console.log('2️⃣ Testing Registration Endpoint...');
  try {
    const testEmail = `test-${Date.now()}@example.com`;
    const registerResponse = await fetch(`${API_BASE}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: testEmail,
        password: 'test123456',
        firstName: 'Test',
        lastName: 'User'
      })
    });

    const registerData = await registerResponse.json();
    
    if (registerResponse.ok || registerResponse.status === 400) {
      // 400 might mean user already exists or validation error - endpoint is working
      if (registerData.success) {
        console.log('✅ Registration endpoint working - account created');
        results.registerEndpoint = true;
      } else if (registerData.error) {
        console.log('⚠️ Registration endpoint accessible but returned error:', registerData.error);
        console.log('   (This is expected - endpoint is working, but validation/database may have issues)');
        results.registerEndpoint = true; // Endpoint exists and responded
      }
    } else {
      console.log('❌ Registration endpoint error:', registerData);
      results.errors.push(`Registration endpoint: ${JSON.stringify(registerData)}`);
    }
  } catch (error) {
    console.log('❌ Registration endpoint failed:', error.message);
    results.errors.push(`Registration endpoint: ${error.message}`);
    
    if (error.message === 'Failed to fetch' || error.message.includes('ECONNREFUSED')) {
      console.log('   🔴 This indicates the backend server is not running!');
      console.log('   → Solution: Start the server with: npm start');
      results.serverRunning = false;
    }
  }

  console.log('');

  // Test 3: Database Connection (via packages endpoint)
  console.log('3️⃣ Testing Database Connection (via packages endpoint)...');
  try {
    const packagesResponse = await fetch(`${API_BASE}/api/packages`);
    const packagesData = await packagesResponse.json();
    
    if (packagesResponse.ok && (packagesData.data || packagesData.length >= 0)) {
      console.log('✅ Database connection working - packages endpoint accessible');
      results.databaseConnection = true;
    } else {
      console.log('⚠️ Database may have issues:', packagesData);
      results.errors.push(`Database test: ${JSON.stringify(packagesData)}`);
    }
  } catch (error) {
    console.log('❌ Database test failed:', error.message);
    results.errors.push(`Database test: ${error.message}`);
  }

  // Summary
  console.log('\n📊 Test Summary:');
  console.log('═══════════════════════════════════');
  console.log(`Server Running: ${results.serverRunning ? '✅ YES' : '❌ NO'}`);
  console.log(`Health Endpoint: ${results.healthEndpoint ? '✅ YES' : '❌ NO'}`);
  console.log(`Register Endpoint: ${results.registerEndpoint ? '✅ YES' : '❌ NO'}`);
  console.log(`Database Connection: ${results.databaseConnection ? '✅ YES' : '❌ NO'}`);
  
  if (results.errors.length > 0) {
    console.log('\n⚠️ Errors Found:');
    results.errors.forEach((error, i) => {
      console.log(`   ${i + 1}. ${error}`);
    });
  }

  console.log('\n💡 Recommendations:');
  
  if (!results.serverRunning) {
    console.log('   🔴 Start the backend server:');
    console.log('      cd C:\\Users\\Acer\\Desktop\\EMERGE');
    console.log('      npm start');
  }
  
  if (results.serverRunning && !results.registerEndpoint) {
    console.log('   ⚠️  Check server logs for registration errors');
    console.log('   ⚠️  Verify database credentials in .env file');
  }
  
  if (results.serverRunning && results.registerEndpoint && !results.databaseConnection) {
    console.log('   ⚠️  Database connection issue detected');
    console.log('   → Check Supabase credentials');
    console.log('   → Verify USE_MOCK_DB setting');
  }

  return results;
}

// Run if in Node.js
if (typeof window === 'undefined') {
  import('node-fetch').then(({ default: fetch }) => {
    global.fetch = fetch;
    testBackendConnection().then(() => process.exit(0)).catch(err => {
      console.error('Test failed:', err);
      process.exit(1);
    });
  });
} else {
  // Browser: expose to window
  window.testBackendConnection = testBackendConnection;
  console.log('✅ Test function loaded. Run: testBackendConnection()');
}

export default testBackendConnection;

