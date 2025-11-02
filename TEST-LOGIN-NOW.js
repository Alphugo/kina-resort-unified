// Quick Login Test - Run in Browser Console
// Copy and paste this entire block

(async function testLoginNow() {
  console.log('🧪 Testing Login After SQL...\n');
  
  // Test Admin Login
  console.log('Testing Admin Login...');
  try {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        email: 'admin@kinaresort.com',
        password: 'password123',
        userType: 'admin'
      })
    });
    
    const data = await response.json();
    
    if (response.ok && data.success) {
      console.log('✅ ADMIN LOGIN SUCCESS!');
      console.log('   User:', data.user);
      console.log('   Redirect:', data.redirectPath);
      console.log('\n🎉 EVERYTHING IS WORKING!');
      return true;
    } else {
      console.log('❌ Login failed:');
      console.log('   Status:', response.status);
      console.log('   Error:', data.error);
      
      // Provide debugging help
      if (data.error?.includes('Invalid') || data.error?.includes('not found')) {
        console.log('\n💡 Debugging:');
        console.log('   1. Check Supabase - verify users exist:');
        console.log('      SELECT email, role, is_active FROM public.users WHERE email = \'admin@kinaresort.com\';');
        console.log('   2. Check server console for login logs');
        console.log('   3. Verify password hash is correct');
      }
      return false;
    }
  } catch (error) {
    console.log('❌ Network error:', error.message);
    console.log('   → Check if server is running: npm start');
    return false;
  }
})();

