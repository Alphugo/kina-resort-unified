// Debug Blank Page - Run in Browser Console
// This will help identify why the page is blank

(function debugBlankPage() {
  console.log('🔍 DEBUGGING BLANK PAGE...\n');
  
  // Check 1: Main element exists?
  const main = document.getElementById('main');
  console.log('1️⃣ Main element:', main ? '✅ EXISTS' : '❌ NOT FOUND');
  if (main) {
    console.log('   Current content:', main.innerHTML || '(empty)');
    console.log('   Content length:', main.innerHTML?.length || 0);
  }
  
  // Check 2: Template exists?
  const template = document.getElementById('tpl-home');
  console.log('\n2️⃣ Home template:', template ? '✅ EXISTS' : '❌ NOT FOUND');
  if (template) {
    console.log('   Template content length:', template.content.innerHTML.length);
  }
  
  // Check 3: Router function exists?
  console.log('\n3️⃣ Router function:', typeof window.router !== 'undefined' ? '✅ EXISTS' : '❌ NOT FOUND');
  
  // Check 4: Current hash/path
  const hash = location.hash;
  const path = hash.replace('#', '') || '/';
  console.log('\n4️⃣ Current route:');
  console.log('   Hash:', hash || '(none)');
  console.log('   Path:', path);
  
  // Check 5: JavaScript errors
  console.log('\n5️⃣ Checking for errors...');
  const scripts = Array.from(document.querySelectorAll('script[type="module"]'));
  const appScript = scripts.find(s => s.src && s.src.includes('app.js'));
  if (appScript) {
    console.log('   ✅ app.js script tag found:', appScript.src);
  } else {
    console.log('   ❌ app.js script tag NOT FOUND');
  }
  
  // Check 6: Try to manually trigger router
  console.log('\n6️⃣ Testing manual router trigger...');
  try {
    // Force hash change
    if (!hash || hash === '') {
      console.log('   → Setting hash to trigger router...');
      location.hash = '#/';
      setTimeout(() => {
        console.log('   → After hash change, main content:', document.getElementById('main')?.innerHTML?.length || 0, 'chars');
      }, 500);
    }
  } catch (e) {
    console.log('   ❌ Error:', e.message);
  }
  
  // Check 7: Check if HomePage function would work
  console.log('\n7️⃣ Testing HomePage template access...');
  if (template) {
    try {
      const frag = template.content.cloneNode(true);
      console.log('   ✅ Template clone successful');
      console.log('   Frag content length:', frag.innerHTML.length);
    } catch (e) {
      console.log('   ❌ Template clone failed:', e.message);
    }
  }
  
  console.log('\n📋 SUMMARY:');
  console.log('═══════════════════════════════════');
  console.log('Main element:', main ? '✅' : '❌');
  console.log('Template:', template ? '✅' : '❌');
  console.log('Current path:', path);
  console.log('Main content:', main?.innerHTML?.length > 0 ? '✅ Has content' : '❌ Empty');
  
  if (!main || !main.innerHTML || main.innerHTML.length === 0) {
    console.log('\n💡 SOLUTION:');
    console.log('   Try navigating to: http://localhost:3000/#/');
    console.log('   Or manually trigger: location.hash = "#/";');
  }
})();

