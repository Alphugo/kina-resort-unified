-- ============================================
-- FETCH ALL TABLE SCHEMAS FROM 'kina' AND 'public'
-- Complete unified view of all tables and columns
-- Run this in Supabase SQL Editor
-- ============================================

-- ============================================
-- 1. ALL TABLES IN BOTH SCHEMAS
-- ============================================

SELECT 
    table_schema,
    table_name,
    table_type,
    CASE 
        WHEN table_schema = 'public' THEN '✅ Active Schema'
        WHEN table_schema = 'kina' THEN '⚠️ Alternative Schema'
        ELSE '❓ Unknown'
    END as schema_status
FROM information_schema.tables
WHERE table_schema IN ('public', 'kina')
AND table_type = 'BASE TABLE'
ORDER BY table_schema, table_name;

-- ============================================
-- 2. COMPLETE COLUMN DETAILS FOR ALL TABLES
-- ============================================

SELECT 
    table_schema,
    table_name,
    column_name,
    ordinal_position,
    data_type,
    character_maximum_length,
    numeric_precision,
    numeric_scale,
    is_nullable,
    column_default,
    CASE 
        WHEN column_default IS NOT NULL THEN '✅'
        ELSE ''
    END as has_default
FROM information_schema.columns
WHERE table_schema IN ('public', 'kina')
ORDER BY table_schema, table_name, ordinal_position;

-- ============================================
-- 3. UNIFIED VIEW: Tables grouped by name
-- Shows which schema(s) each table exists in
-- ============================================

SELECT 
    table_name,
    STRING_AGG(DISTINCT table_schema, ', ' ORDER BY table_schema) as schemas,
    COUNT(DISTINCT table_schema) as schema_count,
    COUNT(*) as total_columns,
    COUNT(DISTINCT column_name) as unique_columns
FROM information_schema.columns
WHERE table_schema IN ('public', 'kina')
GROUP BY table_name
ORDER BY schema_count DESC, table_name;

-- ============================================
-- 4. TABLE COLUMN COMPARISON
-- Shows tables that exist in multiple schemas
-- ============================================

WITH table_schemas AS (
    SELECT 
        table_name,
        table_schema,
        COUNT(*) as column_count
    FROM information_schema.columns
    WHERE table_schema IN ('public', 'kina')
    GROUP BY table_name, table_schema
)
SELECT 
    ts1.table_name,
    ts1.table_schema as schema1,
    ts1.column_count as columns_in_schema1,
    ts2.table_schema as schema2,
    ts2.column_count as columns_in_schema2,
    CASE 
        WHEN ts1.column_count = ts2.column_count THEN '✅ Same column count'
        ELSE '⚠️ Different column counts'
    END as comparison
FROM table_schemas ts1
JOIN table_schemas ts2 
    ON ts1.table_name = ts2.table_name 
    AND ts1.table_schema < ts2.table_schema
ORDER BY ts1.table_name;

-- ============================================
-- 5. DETAILED TABLE STRUCTURES
-- Complete column-by-column breakdown
-- ============================================

-- Users Table (from both schemas)
SELECT 
    'users' as table_name,
    table_schema,
    column_name,
    data_type,
    COALESCE(character_maximum_length::text, 
             numeric_precision::text || CASE WHEN numeric_scale IS NOT NULL THEN ',' || numeric_scale::text ELSE '' END,
             '') as size,
    is_nullable,
    column_default,
    ordinal_position
FROM information_schema.columns
WHERE table_name = 'users'
AND table_schema IN ('public', 'kina')
ORDER BY table_schema, ordinal_position;

-- Bookings Table (from both schemas)
SELECT 
    'bookings' as table_name,
    table_schema,
    column_name,
    data_type,
    COALESCE(character_maximum_length::text, 
             numeric_precision::text || CASE WHEN numeric_scale IS NOT NULL THEN ',' || numeric_scale::text ELSE '' END,
             '') as size,
    is_nullable,
    column_default,
    ordinal_position
FROM information_schema.columns
WHERE table_name = 'bookings'
AND table_schema IN ('public', 'kina')
ORDER BY table_schema, ordinal_position;

-- All Other Tables
SELECT 
    table_name,
    table_schema,
    column_name,
    data_type,
    COALESCE(character_maximum_length::text, 
             numeric_precision::text || CASE WHEN numeric_scale IS NOT NULL THEN ',' || numeric_scale::text ELSE '' END,
             '') as size,
    is_nullable,
    column_default,
    ordinal_position
FROM information_schema.columns
WHERE table_name NOT IN ('users', 'bookings')
AND table_schema IN ('public', 'kina')
ORDER BY table_name, table_schema, ordinal_position;

-- ============================================
-- 6. PRIMARY KEYS IN BOTH SCHEMAS
-- ============================================

SELECT
    tc.table_schema,
    tc.table_name,
    kcu.column_name,
    tc.constraint_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
WHERE tc.constraint_type = 'PRIMARY KEY'
AND tc.table_schema IN ('public', 'kina')
ORDER BY tc.table_schema, tc.table_name;

-- ============================================
-- 7. FOREIGN KEYS IN BOTH SCHEMAS
-- ============================================

SELECT
    tc.table_schema,
    tc.table_name,
    kcu.column_name,
    ccu.table_schema AS foreign_table_schema,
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
AND tc.table_schema IN ('public', 'kina')
ORDER BY tc.table_schema, tc.table_name, kcu.column_name;

-- ============================================
-- 8. INDEXES IN BOTH SCHEMAS
-- ============================================

SELECT
    schemaname,
    tablename,
    indexname,
    indexdef
FROM pg_indexes
WHERE schemaname IN ('public', 'kina')
ORDER BY schemaname, tablename, indexname;

-- ============================================
-- 9. SUMMARY STATISTICS
-- ============================================

SELECT 
    'Summary' as report_type,
    table_schema,
    COUNT(DISTINCT table_name) as table_count,
    COUNT(*) as total_columns,
    COUNT(DISTINCT 
        CASE WHEN is_nullable = 'NO' THEN column_name END
    ) as required_columns,
    COUNT(DISTINCT 
        CASE WHEN column_default IS NOT NULL THEN column_name END
    ) as columns_with_defaults
FROM information_schema.columns
WHERE table_schema IN ('public', 'kina')
GROUP BY table_schema
UNION ALL
SELECT 
    'Total' as report_type,
    'both' as table_schema,
    COUNT(DISTINCT table_name) as table_count,
    COUNT(*) as total_columns,
    COUNT(DISTINCT 
        CASE WHEN is_nullable = 'NO' THEN column_name END
    ) as required_columns,
    COUNT(DISTINCT 
        CASE WHEN column_default IS NOT NULL THEN column_name END
    ) as columns_with_defaults
FROM information_schema.columns
WHERE table_schema IN ('public', 'kina')
ORDER BY report_type DESC, table_schema;

-- ============================================
-- 10. UNIFIED SCHEMA SUGGESTION
-- Tables that should be merged or consolidated
-- ============================================

WITH duplicate_tables AS (
    SELECT 
        table_name,
        COUNT(DISTINCT table_schema) as schema_count
    FROM information_schema.tables
    WHERE table_schema IN ('public', 'kina')
    AND table_type = 'BASE TABLE'
    GROUP BY table_name
    HAVING COUNT(DISTINCT table_schema) > 1
)
SELECT 
    'Tables in multiple schemas (need merging)' as note,
    dt.table_name,
    STRING_AGG(DISTINCT t.table_schema, ', ' ORDER BY t.table_schema) as schemas
FROM duplicate_tables dt
JOIN information_schema.tables t
    ON dt.table_name = t.table_name
WHERE t.table_schema IN ('public', 'kina')
GROUP BY dt.table_name
ORDER BY dt.table_name;

-- If no duplicates found, this will return empty:
SELECT 
    'No duplicate tables found' as message,
    'All tables are in single schema' as status;

