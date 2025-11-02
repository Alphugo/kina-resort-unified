// Quick Login Test - Run in Browser Console
// Copy and paste this entire block into browser console

(async function testLogin() {
  console.log('🔍 Testing Login...\n');
  
  const testCredentials = {
    admin: {
      email: 'admin@kinaresort.com',
      password: 'password123',
      userType: 'admin'
    },
    staff: {
      email: 'staff@kinaresort.com',
      password: 'password123',
      userType: 'staff'
    }
  };
  
  // Test Admin Login
  console.log('1️⃣ Testing Admin Login...');
  try {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(testCredentials.admin)
    });
    
    const data = await response.json();
    
    if (response.ok && data.success) {
      console.log('✅ ADMIN LOGIN WORKS!');
      console.log('   User:', data.user);
      console.log('   Redirect:', data.redirectPath);
    } else {
      console.log('❌ Admin login failed:');
      console.log('   Status:', response.status);
      console.log('   Error:', data.error);
      
      if (data.error?.includes('not found') || data.error?.includes('Invalid')) {
        console.log('   💡 Solution: Run the SQL in QUICK-FIX-LOGIN.sql to create test users');
      }
    }
  } catch (error) {
    console.log('❌ Network error:', error.message);
    console.log('   💡 Check if server is running: npm start');
  }
  
  console.log('\n');
  
  // Test Staff Login
  console.log('2️⃣ Testing Staff Login...');
  try {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(testCredentials.staff)
    });
    
    const data = await response.json();
    
    if (response.ok && data.success) {
      console.log('✅ STAFF LOGIN WORKS!');
      console.log('   User:', data.user);
      console.log('   Redirect:', data.redirectPath);
    } else {
      console.log('❌ Staff login failed:');
      console.log('   Status:', response.status);
      console.log('   Error:', data.error);
    }
  } catch (error) {
    console.log('❌ Network error:', error.message);
  }
  
  console.log('\n📊 Test Complete!');
  console.log('💡 If login fails, run QUICK-FIX-LOGIN.sql in Supabase');
})();

