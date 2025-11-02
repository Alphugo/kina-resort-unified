// List Database Tables Script
// Shows all tables in Supabase database

import dotenv from 'dotenv';
import { getSupabaseService } from './server/db/supabaseClient.js';

dotenv.config();

console.log('🔍 Listing Database Tables in Supabase\n');
console.log('=' .repeat(60));

try {
  const supabase = getSupabaseService();
  
  // Query information_schema to get all tables
  const { data: tables, error } = await supabase.rpc('exec_sql', {
    sql: `
      SELECT 
        table_schema,
        table_name,
        table_type
      FROM information_schema.tables
      WHERE table_schema IN ('public', 'kina', 'auth')
      AND table_type = 'BASE TABLE'
      ORDER BY table_schema, table_name;
    `
  });

  if (error) {
    // Fallback: Query using raw SQL through a different method
    console.log('⚠️  RPC method not available, trying alternative approach...\n');
    
    // Try to query each known schema
    const schemas = ['public', 'kina'];
    const allTables = {};
    
    for (const schema of schemas) {
      console.log(`\n📊 Checking schema: ${schema}`);
      console.log('-'.repeat(60));
      
      // Try to query a known table to test if schema exists
      // We'll list common tables and check if they exist
      const commonTables = [
        'users', 'bookings', 'packages', 'booking_items', 
        'rooms', 'audit_logs', 'email_logs', 'admin_settings',
        'reservations_calendar', 'password_reset_otps'
      ];
      
      const existingTables = [];
      for (const tableName of commonTables) {
        try {
          // Try a simple select with limit 0 to check if table exists
          const { error: tableError } = await supabase
            .from(schema === 'public' ? tableName : `${schema}.${tableName}`)
            .select('*')
            .limit(0);
          
          if (!tableError) {
            existingTables.push(tableName);
          }
        } catch (err) {
          // Table doesn't exist or schema doesn't exist
        }
      }
      
      if (existingTables.length > 0) {
        console.log(`✅ Found ${existingTables.length} tables:`);
        existingTables.forEach(table => {
          console.log(`   - ${table}`);
        });
        allTables[schema] = existingTables;
      } else {
        console.log(`❌ No tables found in '${schema}' schema`);
      }
    }
    
    // Summary
    console.log('\n📊 Summary:');
    console.log('='.repeat(60));
    let totalTables = 0;
    Object.entries(allTables).forEach(([schema, tables]) => {
      console.log(`\n${schema} schema: ${tables.length} tables`);
      totalTables += tables.length;
    });
    
    if (totalTables === 0) {
      console.log('\n⚠️  No tables found. You may need to run UNIFIED-DATABASE-SCHEMA.sql first.');
    }
    
  } else {
    // Group by schema
    const bySchema = {};
    tables.forEach(table => {
      const schema = table.table_schema;
      if (!bySchema[schema]) {
        bySchema[schema] = [];
      }
      bySchema[schema].push(table.table_name);
    });
    
    console.log('\n📊 Tables by Schema:\n');
    Object.entries(bySchema).forEach(([schema, tableNames]) => {
      console.log(`${schema} schema (${tableNames.length} tables):`);
      console.log('-'.repeat(60));
      tableNames.forEach(name => {
        console.log(`  ✓ ${name}`);
      });
      console.log();
    });
  }
  
} catch (error) {
  console.error('❌ Error querying database:', error.message);
  console.error('\n💡 Tip: Make sure:');
  console.error('   1. SUPABASE_URL is set in .env');
  console.error('   2. SUPABASE_SERVICE_ROLE_KEY is set in .env');
  console.error('   3. You have run UNIFIED-DATABASE-SCHEMA.sql in Supabase');
}

console.log('\n' + '='.repeat(60));
console.log('\n💡 To see all tables in Supabase SQL Editor, run:');
console.log('   SELECT table_schema, table_name');
console.log('   FROM information_schema.tables');
console.log('   WHERE table_schema IN (\'public\', \'kina\')');
console.log('   ORDER BY table_schema, table_name;');

