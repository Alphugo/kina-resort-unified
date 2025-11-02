// ========================================
// COPY THIS ENTIRE BLOCK INTO BROWSER CONSOLE (F12)
// ========================================

(function() {
  console.clear();
  console.log('🔍 FINDING ALL ERRORS...\n');
  
  const issues = [];
  
  // 1. Check Main Element
  const main = document.getElementById('main');
  if (!main) {
    issues.push({ type: 'ERROR', msg: 'Main element NOT FOUND' });
  } else if (!main.innerHTML || main.innerHTML.trim().length === 0) {
    issues.push({ type: 'WARNING', msg: 'Main element is EMPTY - content not loaded' });
  }
  
  // 2. Check Template
  const template = document.getElementById('tpl-home');
  if (!template) {
    issues.push({ type: 'ERROR', msg: 'Home template NOT FOUND' });
  }
  
  // 3. Check Script Loading
  const appScript = document.querySelector('script[src*="app.js"]');
  if (!appScript) {
    issues.push({ type: 'ERROR', msg: 'app.js script NOT LOADED' });
  }
  
  // 4. Check Current Route
  const hash = location.hash;
  if (!hash || hash === '') {
    issues.push({ type: 'WARNING', msg: 'No hash set - router may not run' });
  }
  
  // 5. Display Results
  console.log('═══════════════════════════════════');
  if (issues.length === 0) {
    console.log('✅ NO ERRORS FOUND!');
    console.log('If page is blank, try: location.hash = "#/";');
  } else {
    console.log('ISSUES FOUND:\n');
    issues.forEach((issue, i) => {
      console.log(`${i + 1}. ${issue.type === 'ERROR' ? '❌' : '⚠️'} ${issue.msg}`);
    });
    
    console.log('\n🔧 QUICK FIXES:');
    console.log('═══════════════════════════════════');
    if (issues.some(i => i.msg.includes('Main'))) {
      console.log('1. Main element missing - check HTML');
    }
    if (issues.some(i => i.msg.includes('Template'))) {
      console.log('2. Template missing - check HTML');
    }
    if (issues.some(i => i.msg.includes('hash'))) {
      console.log('3. Run: location.hash = "#/";');
    }
  }
  
  console.log('\n📍 Current Status:');
  console.log('   URL:', window.location.href);
  console.log('   Hash:', location.hash || '(none)');
  console.log('   Main content length:', main?.innerHTML?.length || 0);
  
  console.log('\n🚀 Try This:');
  console.log('   location.hash = "#/";');
  
  return issues;
})();

