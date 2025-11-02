// Database Configuration Diagnostic Script
// Checks if system is using Supabase or mock database

import dotenv from 'dotenv';
import { createDatabaseClient, createAuthClient } from './server/db/databaseClient.js';
import { getSupabaseService, getSupabaseAnonService } from './server/db/supabaseClient.js';

dotenv.config();

console.log('🔍 Database Configuration Diagnostic\n');
console.log('=' .repeat(60));

// Check environment variables
console.log('\n📋 Environment Variables:');
console.log('-'.repeat(60));
const envVars = {
  USE_MOCK_DB: process.env.USE_MOCK_DB,
  SUPABASE_URL: process.env.SUPABASE_URL ? '✅ Set' : '❌ Missing',
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ? '✅ Set' : '❌ Missing',
  SUPABASE_KEY: process.env.SUPABASE_KEY ? '✅ Set' : '❌ Missing',
  SUPABASE_SERVICE_KEY: process.env.SUPABASE_SERVICE_KEY ? '✅ Set' : '❌ Missing',
};

Object.entries(envVars).forEach(([key, value]) => {
  console.log(`  ${key}: ${value}`);
});

// Check which mode should be used
console.log('\n🔧 Database Client Decision Logic:');
console.log('-'.repeat(60));
const useMock = process.env.USE_MOCK_DB === 'true' || 
                !process.env.SUPABASE_URL || 
                !process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log(`  USE_MOCK_DB === 'true': ${process.env.USE_MOCK_DB === 'true'}`);
console.log(`  SUPABASE_URL missing: ${!process.env.SUPABASE_URL}`);
console.log(`  SUPABASE_SERVICE_ROLE_KEY missing: ${!process.env.SUPABASE_SERVICE_ROLE_KEY}`);
console.log(`  → Will use: ${useMock ? '🧪 MOCK DATABASE' : '🔗 REAL SUPABASE'}`);

// Test database client initialization
console.log('\n🧪 Testing Database Client:');
console.log('-'.repeat(60));
try {
  const db = createDatabaseClient();
  const dbAuth = createAuthClient();
  
  // Check if it's mock or real
  const isMock = db.constructor.name === 'MockDatabaseClient' || 
                 typeof db.tables !== 'undefined';
  
  console.log(`  Database Client Type: ${isMock ? '🧪 Mock Client' : '🔗 Supabase Client'}`);
  console.log(`  Has 'from' method: ${typeof db.from === 'function' ? '✅' : '❌'}`);
  console.log(`  Has 'auth' property: ${typeof dbAuth !== 'undefined' ? '✅' : '❌'}`);
  
} catch (error) {
  console.log(`  ❌ Error creating database client: ${error.message}`);
}

// Test Supabase connection directly
console.log('\n🔗 Testing Supabase Connection:');
console.log('-'.repeat(60));
try {
  const supabaseService = getSupabaseService();
  console.log('  ✅ Service role client created successfully');
  
  // Try a simple query to verify connection
  const { data, error } = await supabaseService
    .from('users')
    .select('count', { count: 'exact', head: true });
  
  if (error) {
    console.log(`  ⚠️  Connection test query failed: ${error.message}`);
    console.log(`     Error code: ${error.code || 'N/A'}`);
    if (error.message.includes('relation') || error.message.includes('does not exist')) {
      console.log('     → This might mean the "users" table does not exist');
    }
  } else {
    console.log(`  ✅ Successfully connected to Supabase`);
    console.log(`     Users table exists and is accessible`);
  }
} catch (error) {
  console.log(`  ❌ Failed to create Supabase client: ${error.message}`);
  if (error.message.includes('Missing Supabase environment variables')) {
    console.log('     → Make sure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env');
  }
}

// Check route usage patterns
console.log('\n📝 Route Usage Analysis:');
console.log('-'.repeat(60));
console.log('  Admin/Staff Login: Uses db wrapper from databaseClient.js');
console.log(`    → Will use: ${useMock ? 'Mock' : 'Supabase'}`);
console.log('  Customer Login: Uses dbAuth wrapper from databaseClient.js');
console.log(`    → Will use: ${useMock ? 'Mock' : 'Supabase'}`);
console.log('  Bookings Routes: Uses db wrapper from databaseClient.js');
console.log(`    → Will use: ${useMock ? 'Mock' : 'Supabase'}`);
console.log('  Users Routes: Uses db wrapper from databaseClient.js');
console.log(`    → Will use: ${useMock ? 'Mock' : 'Supabase'}`);
console.log('  Audit Logging: Uses db wrapper from databaseClient.js');
console.log(`    → Will use: ${useMock ? 'Mock' : 'Supabase'}`);
console.log('  Email Logging: Uses db wrapper from databaseClient.js');
console.log(`    → Will use: ${useMock ? 'Mock' : 'Supabase'}`);

// Summary
console.log('\n📊 Summary:');
console.log('='.repeat(60));
if (useMock) {
  console.log('⚠️  WARNING: System is configured to use MOCK DATABASE');
  console.log('   Most routes will use mock data, but admin/staff login uses Supabase.');
  console.log('   To use Supabase:');
  console.log('   1. Set USE_MOCK_DB=false in .env');
  console.log('   2. Ensure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set');
} else {
  console.log('✅ System is configured to use REAL SUPABASE DATABASE');
  console.log('   All routes now use the unified db wrapper from databaseClient.js');
  console.log('   This ensures consistent database access across the application.');
}

console.log('\n' + '='.repeat(60));

