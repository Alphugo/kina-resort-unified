// Fetch All Table Schemas from 'kina' and 'public' schemas
// Creates a unified/merged view of all tables and columns

import dotenv from 'dotenv';
import { getSupabaseService } from './server/db/supabaseClient.js';

dotenv.config();

console.log('🔍 Fetching All Table Schemas (kina + public)\n');
console.log('='.repeat(80));

try {
  const supabase = getSupabaseService();
  
  // Query to get all tables and columns from both schemas
  // We'll check each schema manually since Supabase may not support cross-schema queries directly
  
  const schemas = ['public', 'kina'];
  const allSchemas = {};
  
  for (const schema of schemas) {
    console.log(`\n📊 Checking Schema: ${schema.toUpperCase()}`);
    console.log('-'.repeat(80));
    
    // List of common table names to check
    const possibleTables = [
      'users', 'bookings', 'packages', 'booking_items', 'rooms',
      'reservations_calendar', 'admin_settings', 'audit_logs',
      'email_logs', 'password_reset_otps', 'rooms_types', 'room_types',
      'function_halls', 'cottages', 'guests', 'payments'
    ];
    
    const schemaTables = {};
    
    for (const tableName of possibleTables) {
      try {
        // Try to query the table (with or without schema prefix)
        const tableToQuery = schema === 'public' ? tableName : `${schema}.${tableName}`;
        
        // Try a simple query to see if table exists
        const { data, error } = await supabase
          .from(schema === 'public' ? tableName : tableName)
          .select('*')
          .limit(0);
        
        if (!error) {
          // Table exists, get column info
          const { data: sampleData } = await supabase
            .from(schema === 'public' ? tableName : tableName)
            .select('*')
            .limit(1);
          
          if (sampleData && sampleData.length > 0) {
            const columns = Object.keys(sampleData[0]).map(col => {
              const sampleValue = sampleData[0][col];
              return {
                name: col,
                type: typeof sampleValue,
                sample: sampleValue !== null ? String(sampleValue).substring(0, 50) : 'NULL'
              };
            });
            
            schemaTables[tableName] = {
              exists: true,
              columns: columns,
              schema: schema
            };
            
            console.log(`  ✅ ${tableName} (${columns.length} columns)`);
          } else {
            // Table exists but empty
            schemaTables[tableName] = {
              exists: true,
              columns: [],
              schema: schema,
              empty: true
            };
            console.log(`  ⚠️  ${tableName} (exists but empty)`);
          }
        }
      } catch (err) {
        // Table doesn't exist or error accessing
      }
    }
    
    if (Object.keys(schemaTables).length > 0) {
      allSchemas[schema] = schemaTables;
    } else {
      console.log(`  ❌ No tables found in '${schema}' schema`);
      allSchemas[schema] = {};
    }
  }
  
  // Generate unified schema report
  console.log('\n' + '='.repeat(80));
  console.log('📋 UNIFIED SCHEMA REPORT');
  console.log('='.repeat(80));
  
  // Combine tables from both schemas
  const unifiedTables = {};
  
  Object.entries(allSchemas).forEach(([schema, tables]) => {
    Object.entries(tables).forEach(([tableName, tableInfo]) => {
      if (!unifiedTables[tableName]) {
        unifiedTables[tableName] = {
          schemas: [],
          columns: []
        };
      }
      unifiedTables[tableName].schemas.push(schema);
      
      // Merge columns (avoid duplicates)
      tableInfo.columns.forEach(col => {
        const existing = unifiedTables[tableName].columns.find(c => c.name === col.name);
        if (!existing) {
          unifiedTables[tableName].columns.push({
            ...col,
            schema: schema
          });
        } else if (existing.schema !== schema) {
          // Column exists in multiple schemas
          existing.multipleSchemas = true;
          existing.schemas = [existing.schema, schema];
        }
      });
    });
  });
  
  // Display unified view
  console.log('\n📊 Unified Tables View:');
  console.log('-'.repeat(80));
  
  Object.entries(unifiedTables).forEach(([tableName, info]) => {
    console.log(`\n📋 ${tableName.toUpperCase()}`);
    console.log(`   Schemas: ${info.schemas.join(', ')}`);
    console.log(`   Columns (${info.columns.length}):`);
    info.columns.forEach(col => {
      const schemaNote = col.multipleSchemas ? ` [${col.schemas.join(', ')}]` : ` [${col.schema}]`;
      console.log(`     - ${col.name.padEnd(30)} : ${col.type.padEnd(10)}${schemaNote}`);
    });
  });
  
  // Summary
  console.log('\n' + '='.repeat(80));
  console.log('📊 SUMMARY');
  console.log('='.repeat(80));
  console.log(`\nTotal Unique Tables: ${Object.keys(unifiedTables).length}`);
  console.log(`Tables in 'public': ${allSchemas.public ? Object.keys(allSchemas.public).length : 0}`);
  console.log(`Tables in 'kina': ${allSchemas.kina ? Object.keys(allSchemas.kina).length : 0}`);
  
  // Save to file
  const fs = await import('fs');
  const report = {
    fetched_at: new Date().toISOString(),
    schemas: allSchemas,
    unified: unifiedTables,
    summary: {
      total_tables: Object.keys(unifiedTables).length,
      public_tables: allSchemas.public ? Object.keys(allSchemas.public).length : 0,
      kina_tables: allSchemas.kina ? Object.keys(allSchemas.kina).length : 0
    }
  };
  
  fs.writeFileSync('schema-fetch-report.json', JSON.stringify(report, null, 2));
  console.log('\n💾 Report saved to: schema-fetch-report.json');
  
} catch (error) {
  console.error('❌ Error fetching schemas:', error.message);
  console.error('\nStack:', error.stack);
}

