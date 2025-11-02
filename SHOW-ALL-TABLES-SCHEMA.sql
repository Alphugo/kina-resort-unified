-- ============================================
-- COMPLETE DATABASE SCHEMA - ALL TABLES
-- Shows full table structure with columns, types, constraints
-- Run this in Supabase SQL Editor
-- ============================================

-- ============================================
-- 1. List All Tables with Row Counts
-- ============================================

SELECT 
    'Tables Overview' as section,
    table_schema,
    table_name,
    (SELECT COUNT(*) 
     FROM information_schema.columns 
     WHERE table_schema = t.table_schema 
     AND table_name = t.table_name) as column_count
FROM information_schema.tables t
WHERE table_schema = 'public'
AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- ============================================
-- 2. Complete Column Details for Each Table
-- ============================================

-- Users Table Schema
SELECT 
    'users' as table_name,
    column_name,
    data_type,
    character_maximum_length,
    is_nullable,
    column_default,
    ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'users'
ORDER BY ordinal_position;

-- Bookings Table Schema
SELECT 
    'bookings' as table_name,
    column_name,
    data_type,
    character_maximum_length,
    numeric_precision,
    numeric_scale,
    is_nullable,
    column_default,
    ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'bookings'
ORDER BY ordinal_position;

-- Packages Table Schema
SELECT 
    'packages' as table_name,
    column_name,
    data_type,
    character_maximum_length,
    is_nullable,
    column_default,
    ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'packages'
ORDER BY ordinal_position;

-- Booking Items Table Schema
SELECT 
    'booking_items' as table_name,
    column_name,
    data_type,
    character_maximum_length,
    numeric_precision,
    numeric_scale,
    is_nullable,
    column_default,
    ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'booking_items'
ORDER BY ordinal_position;

-- Rooms Table Schema
SELECT 
    'rooms' as table_name,
    column_name,
    data_type,
    character_maximum_length,
    numeric_precision,
    numeric_scale,
    is_nullable,
    column_default,
    ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'rooms'
ORDER BY ordinal_position;

-- Reservations Calendar Table Schema
SELECT 
    'reservations_calendar' as table_name,
    column_name,
    data_type,
    is_nullable,
    column_default,
    ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'reservations_calendar'
ORDER BY ordinal_position;

-- Admin Settings Table Schema
SELECT 
    'admin_settings' as table_name,
    column_name,
    data_type,
    is_nullable,
    column_default,
    ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'admin_settings'
ORDER BY ordinal_position;

-- Audit Logs Table Schema
SELECT 
    'audit_logs' as table_name,
    column_name,
    data_type,
    character_maximum_length,
    is_nullable,
    column_default,
    ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'audit_logs'
ORDER BY ordinal_position;

-- Email Logs Table Schema
SELECT 
    'email_logs' as table_name,
    column_name,
    data_type,
    character_maximum_length,
    is_nullable,
    column_default,
    ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'email_logs'
ORDER BY ordinal_position;

-- Password Reset OTPs Table Schema
SELECT 
    'password_reset_otps' as table_name,
    column_name,
    data_type,
    character_maximum_length,
    is_nullable,
    column_default,
    ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'password_reset_otps'
ORDER BY ordinal_position;

-- ============================================
-- 3. All Columns Combined View
-- ============================================

SELECT 
    table_name,
    column_name,
    data_type,
    COALESCE(character_maximum_length::text, 
             numeric_precision::text || ',' || COALESCE(numeric_scale::text, ''), 
             '') as size_info,
    is_nullable,
    column_default,
    ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_type = 'BASE TABLE'
ORDER BY table_name, ordinal_position;

-- ============================================
-- 4. Foreign Key Relationships
-- ============================================

SELECT
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name,
    tc.constraint_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
AND tc.table_schema = 'public'
ORDER BY tc.table_name, kcu.column_name;

-- ============================================
-- 5. Primary Keys
-- ============================================

SELECT
    tc.table_name,
    kcu.column_name,
    tc.constraint_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
WHERE tc.constraint_type = 'PRIMARY KEY'
AND tc.table_schema = 'public'
ORDER BY tc.table_name;

-- ============================================
-- 6. Indexes
-- ============================================

SELECT
    schemaname,
    tablename,
    indexname,
    indexdef
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;

-- ============================================
-- 7. Check Constraints
-- ============================================

SELECT
    tc.table_name,
    tc.constraint_name,
    cc.check_clause
FROM information_schema.table_constraints AS tc
JOIN information_schema.check_constraints AS cc
    ON tc.constraint_name = cc.constraint_name
WHERE tc.constraint_type = 'CHECK'
AND tc.table_schema = 'public'
ORDER BY tc.table_name;

-- ============================================
-- 8. Complete Table Creation Statements
-- ============================================

-- Get DDL for users table
SELECT 
    'users' as table_name,
    pg_get_tabledef('public.users') as table_definition;

-- Get DDL for bookings table
SELECT 
    'bookings' as table_name,
    pg_get_tabledef('public.bookings') as table_definition;

-- Get DDL for packages table
SELECT 
    'packages' as table_name,
    pg_get_tabledef('public.packages') as table_definition;

-- Note: If pg_get_tabledef doesn't work, use this alternative:
-- SELECT 
--     'CREATE TABLE statement' as info,
--     'Use UNIFIED-DATABASE-SCHEMA.sql for complete definitions' as message;

