-- ============================================
-- List All Tables in Database
-- Run this in Supabase SQL Editor to see all tables
-- ============================================

-- List tables in public schema (default)
SELECT 
    'public' as schema_name,
    table_name,
    'BASE TABLE' as table_type
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- List tables in kina schema (if it exists)
SELECT 
    'kina' as schema_name,
    table_name,
    'BASE TABLE' as table_type
FROM information_schema.tables
WHERE table_schema = 'kina'
AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- Combined view of all tables
SELECT 
    table_schema,
    table_name,
    table_type
FROM information_schema.tables
WHERE table_schema IN ('public', 'kina')
AND table_type = 'BASE TABLE'
ORDER BY table_schema, table_name;

-- Count tables by schema
SELECT 
    table_schema,
    COUNT(*) as table_count
FROM information_schema.tables
WHERE table_schema IN ('public', 'kina')
AND table_type = 'BASE TABLE'
GROUP BY table_schema
ORDER BY table_schema;

-- Expected tables from UNIFIED-DATABASE-SCHEMA.sql (public schema)
-- This shows which tables should exist:
SELECT 
    'Expected Tables' as info,
    'public' as schema_name,
    ARRAY[
        'users',
        'bookings',
        'packages',
        'booking_items',
        'rooms',
        'reservations_calendar',
        'admin_settings',
        'audit_logs',
        'email_logs',
        'password_reset_otps'
    ]::text[] as table_names;

-- Check if expected tables exist
WITH expected_tables AS (
    SELECT unnest(ARRAY[
        'users',
        'bookings',
        'packages',
        'booking_items',
        'rooms',
        'reservations_calendar',
        'admin_settings',
        'audit_logs',
        'email_logs',
        'password_reset_otps'
    ]) as table_name
)
SELECT 
    e.table_name,
    CASE 
        WHEN t.table_name IS NOT NULL THEN '✅ EXISTS'
        ELSE '❌ MISSING'
    END as status,
    t.table_schema
FROM expected_tables e
LEFT JOIN information_schema.tables t 
    ON t.table_name = e.table_name 
    AND t.table_schema = 'public'
ORDER BY 
    CASE WHEN t.table_name IS NOT NULL THEN 0 ELSE 1 END,
    e.table_name;

