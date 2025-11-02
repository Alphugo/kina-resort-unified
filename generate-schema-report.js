// Generate Complete Database Schema Report
// Shows all tables with their full structure

import dotenv from 'dotenv';
import { getSupabaseService } from './server/db/supabaseClient.js';

dotenv.config();

console.log('📊 Generating Complete Database Schema Report\n');
console.log('='.repeat(80));

try {
  const supabase = getSupabaseService();
  
  // Get all tables
  const tables = [
    'users', 'bookings', 'packages', 'booking_items', 'rooms',
    'reservations_calendar', 'admin_settings', 'audit_logs',
    'email_logs', 'password_reset_otps'
  ];
  
  for (const tableName of tables) {
    console.log(`\n${'='.repeat(80)}`);
    console.log(`📋 TABLE: ${tableName.toUpperCase()}`);
    console.log('='.repeat(80));
    
    // Try to get sample row to understand structure
    const { data: sampleData, error: sampleError } = await supabase
      .from(tableName)
      .select('*')
      .limit(1);
    
    if (!sampleError && sampleData && sampleData.length > 0) {
      console.log('\n📝 Sample Data Structure:');
      console.log('-'.repeat(80));
      const sampleRow = sampleData[0];
      Object.entries(sampleRow).forEach(([key, value]) => {
        const type = typeof value;
        const valuePreview = value === null ? 'NULL' : 
                            typeof value === 'string' ? `"${value.substring(0, 50)}${value.length > 50 ? '...' : ''}"` :
                            typeof value === 'object' ? JSON.stringify(value).substring(0, 50) :
                            String(value);
        console.log(`  ${key.padEnd(30)} : ${type.padEnd(10)} = ${valuePreview}`);
      });
    }
    
    // Try to get row count
    const { count, error: countError } = await supabase
      .from(tableName)
      .select('*', { count: 'exact', head: true });
    
    if (!countError) {
      console.log(`\n📊 Row Count: ${count || 0}`);
    }
  }
  
  console.log('\n' + '='.repeat(80));
  console.log('\n✅ Schema report complete!');
  console.log('\n💡 For complete column definitions, run SHOW-ALL-TABLES-SCHEMA.sql in Supabase SQL Editor');
  
} catch (error) {
  console.error('❌ Error generating schema report:', error.message);
  console.error('\nStack:', error.stack);
}

