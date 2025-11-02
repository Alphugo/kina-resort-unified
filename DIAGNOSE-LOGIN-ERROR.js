// Diagnostic Script - Run in Browser Console
// This will check what's happening with login

(async function diagnoseLogin() {
  console.log('🔍 DIAGNOSING LOGIN ERROR...\n');
  
  // Test 1: Check if server is accessible
  console.log('1️⃣ Testing server health...');
  try {
    const health = await fetch('http://localhost:3000/health');
    const healthData = await health.json();
    console.log('✅ Server is running:', healthData);
  } catch (error) {
    console.log('❌ Server not accessible:', error.message);
    return;
  }
  
  console.log('\n');
  
  // Test 2: Try admin login with detailed logging
  console.log('2️⃣ Testing Admin Login (with userType)...');
  try {
    const loginData = {
      email: 'admin@kinaresort.com',
      password: 'password123',
      userType: 'admin'  // CRITICAL: Must include userType
    };
    
    console.log('📤 Sending login request:', {
      email: loginData.email,
      hasPassword: !!loginData.password,
      userType: loginData.userType
    });
    
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify(loginData)
    });
    
    console.log('📥 Response status:', response.status);
    const data = await response.json();
    console.log('📥 Response data:', data);
    
    if (response.ok && data.success) {
      console.log('✅ LOGIN SUCCESS!');
      console.log('   User:', data.user);
    } else {
      console.log('❌ LOGIN FAILED');
      console.log('   Status:', response.status);
      console.log('   Error:', data.error);
      
      // Provide specific guidance
      if (data.error?.includes('Invalid email or password') || data.error === 'Invalid credentials') {
        console.log('\n💡 POSSIBLE CAUSES:');
        console.log('   1. User does not exist in database');
        console.log('   2. Password hash does not match');
        console.log('   3. User is inactive or role mismatch');
        console.log('\n🔧 SOLUTION:');
        console.log('   → Run QUICK-FIX-LOGIN.sql in Supabase SQL Editor');
        console.log('   → Verify user exists: SELECT * FROM public.users WHERE email = \'admin@kinaresort.com\';');
      }
    }
  } catch (error) {
    console.log('❌ Network error:', error.message);
  }
  
  console.log('\n');
  
  // Test 3: Check if user exists (via database query endpoint if available)
  console.log('3️⃣ Verifying user exists in database...');
  console.log('   💡 Check Supabase dashboard:');
  console.log('      → Go to Table Editor');
  console.log('      → Open "users" table');
  console.log('      → Search for: admin@kinaresort.com');
  console.log('      → Should have: role="admin", is_active=true, password hash starting with $2a$10$');
  
  console.log('\n✅ Diagnostic complete!');
  console.log('\n📋 NEXT STEPS:');
  console.log('   1. Verify users exist in Supabase users table');
  console.log('   2. If not, run QUICK-FIX-LOGIN.sql');
  console.log('   3. Check server console for detailed login logs');
  console.log('   4. Make sure userType is included in login request');
})();

