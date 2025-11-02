// Complete Error Diagnostic - Run in Browser Console (F12)
// Copy and paste this entire block

(function findErrors() {
  console.log('🔍 COMPLETE ERROR DIAGNOSTIC\n');
  console.log('═══════════════════════════════════\n');
  
  const errors = [];
  const warnings = [];
  
  // Check 1: Main Element
  const main = document.getElementById('main');
  if (!main) {
    errors.push('❌ CRITICAL: <main id="main"> element NOT FOUND in HTML');
  } else {
    console.log('✅ Main element exists');
    if (!main.innerHTML || main.innerHTML.trim().length === 0) {
      warnings.push('⚠️ Main element is EMPTY - content not loaded');
    }
  }
  
  // Check 2: Template
  const template = document.getElementById('tpl-home');
  if (!template) {
    errors.push('❌ CRITICAL: <template id="tpl-home"> NOT FOUND');
  } else {
    console.log('✅ Home template exists');
  }
  
  // Check 3: Script Loading
  const scripts = Array.from(document.querySelectorAll('script[type="module"]'));
  const appScript = scripts.find(s => s.src && s.src.includes('app.js'));
  if (!appScript) {
    errors.push('❌ app.js script NOT LOADED');
  } else {
    console.log('✅ app.js script tag found:', appScript.src);
  }
  
  // Check 4: Current Route
  const hash = location.hash;
  const path = hash.replace('#', '') || '/';
  console.log('\n📍 Current Route:');
  console.log('   URL:', window.location.href);
  console.log('   Hash:', hash || '(none)');
  console.log('   Path:', path);
  
  // Check 5: Try to Access Router
  console.log('\n5️⃣ Testing Router Function...');
  try {
    // Check if router would run
    if (!hash || hash === '') {
      warnings.push('⚠️ No hash set - router may not trigger');
      console.log('   → Solution: Set location.hash = "#/"');
    }
  } catch (e) {
    errors.push(`❌ Router error: ${e.message}`);
  }
  
  // Check 6: Network Errors
  console.log('\n6️⃣ Check Network Tab for:');
  console.log('   - Failed requests (red)');
  console.log('   - app.js status should be 200');
  console.log('   - styles.css status should be 200');
  
  // Check 7: Console Errors
  console.log('\n7️⃣ Check Console Tab for:');
  console.log('   - Red error messages');
  console.log('   - Import/module errors');
  console.log('   - Reference errors');
  
  // Summary
  console.log('\n📊 ERROR SUMMARY:');
  console.log('═══════════════════════════════════');
  
  if (errors.length > 0) {
    console.log('\n❌ ERRORS FOUND:');
    errors.forEach((err, i) => console.log(`   ${i + 1}. ${err}`));
  } else {
    console.log('✅ No critical errors detected');
  }
  
  if (warnings.length > 0) {
    console.log('\n⚠️ WARNINGS:');
    warnings.forEach((warn, i) => console.log(`   ${i + 1}. ${warn}`));
  }
  
  // Solutions
  if (errors.length > 0 || warnings.length > 0) {
    console.log('\n🔧 QUICK FIXES:');
    console.log('═══════════════════════════════════');
    
    if (!main) {
      console.log('\n1. Main element missing:');
      console.log('   → Check public/index.html has <main id="main"></main>');
    }
    
    if (!template) {
      console.log('\n2. Template missing:');
      console.log('   → Check public/index.html has <template id="tpl-home">');
    }
    
    if (!hash || hash === '') {
      console.log('\n3. Hash not set:');
      console.log('   → Run: location.hash = "#/";');
      console.log('   → Or navigate to: http://localhost:3000/#/');
    }
    
    if (main && !main.innerHTML) {
      console.log('\n4. Main element empty:');
      console.log('   → Router may not have run');
      console.log('   → Try: location.hash = "#/";');
      console.log('   → Check console for JavaScript errors');
    }
  } else {
    console.log('\n✅ Everything looks good!');
    console.log('   If page is still blank, check Network tab for failed requests');
  }
  
  // Manual trigger
  console.log('\n🚀 Try This:');
  console.log('   location.hash = "#/";');
  
  return { errors, warnings };
})();

