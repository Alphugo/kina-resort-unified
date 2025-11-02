// Quick test script to check database connection and users
// Run: node test-login.js

import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_KEY;

console.log('🔍 Testing Database Connection...\n');
console.log('Supabase URL:', supabaseUrl);
console.log('Using Key:', supabaseKey ? `${supabaseKey.substring(0, 20)}...` : 'MISSING');

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  try {
    // Test 1: Check if users table exists and can be queried
    console.log('\n📊 Test 1: Checking users table...');
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('email, role, is_active')
      .limit(10);

    if (usersError) {
      console.error('❌ Error accessing users table:', usersError.message);
      console.error('   This might mean the table doesn\'t exist yet.');
      console.error('   Run SETUP-DATABASE.sql in Supabase SQL Editor first.');
      return;
    }

    console.log(`✅ Users table accessible. Found ${users.length} user(s):`);
    users.forEach(user => {
      console.log(`   - ${user.email} (${user.role}, active: ${user.is_active})`);
    });

    if (users.length === 0) {
      console.log('\n⚠️  No users found in database!');
      console.log('   You need to create test users.');
      console.log('   Run CREATE-TEST-USERS.sql in Supabase SQL Editor.');
    }

    // Test 2: Check for test users
    console.log('\n📊 Test 2: Checking for test accounts...');
    const { data: adminUser } = await supabase
      .from('users')
      .select('*')
      .eq('email', 'admin@kinaresort.com')
      .single();

    const { data: staffUser } = await supabase
      .from('users')
      .select('*')
      .eq('email', 'staff@kinaresort.com')
      .single();

    if (adminUser) {
      console.log('✅ Admin user exists:', adminUser.email);
    } else {
      console.log('❌ Admin user NOT found: admin@kinaresort.com');
    }

    if (staffUser) {
      console.log('✅ Staff user exists:', staffUser.email);
    } else {
      console.log('❌ Staff user NOT found: staff@kinaresort.com');
    }

    // Test 3: Try password verification (if users exist)
    if (adminUser) {
      console.log('\n📊 Test 3: Testing password verification...');
      const bcrypt = (await import('bcryptjs')).default;
      const testPassword = 'password123';
      const isValid = await bcrypt.compare(testPassword, adminUser.password);
      
      if (isValid) {
        console.log('✅ Password verification works!');
        console.log('   Test password "password123" matches admin password hash.');
      } else {
        console.log('❌ Password verification failed!');
        console.log('   The stored password hash might be incorrect.');
      }
    }

    console.log('\n✨ Database connection test complete!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Stack:', error.stack);
  }
}

testConnection();

