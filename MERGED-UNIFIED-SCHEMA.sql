-- ============================================
-- MERGED/UNIFIED SCHEMA FOR KINA RESORT
-- Consolidates tables from both 'public' and 'kina' schemas
-- Run this AFTER reviewing which schema has the most recent data
-- ============================================

-- ============================================
-- STEP 1: Analyze Schema Differences
-- ============================================

-- Check row counts in both schemas to determine which has more data
SELECT 
    'Row Count Comparison' as analysis,
    'public' as schema_name,
    'users' as table_name,
    COUNT(*) as row_count
FROM public.users
UNION ALL
SELECT 
    'Row Count Comparison',
    'kina',
    'users',
    COUNT(*)
FROM kina.users
UNION ALL
SELECT 
    'Row Count Comparison',
    'public',
    'bookings',
    COUNT(*)
FROM public.bookings
UNION ALL
SELECT 
    'Row Count Comparison',
    'kina',
    'bookings',
    COUNT(*)
FROM kina.bookings;

-- ============================================
-- STEP 2: Backup Recommendation
-- ============================================
-- BEFORE running any migration:
-- 1. Export data from both schemas
-- 2. Create database backup
-- 3. Review row counts above
-- 4. Decide which schema to keep (likely 'public')

-- ============================================
-- STEP 3: Merge Data from 'kina' to 'public' (if needed)
-- ============================================
-- Only run these if 'kina' schema has data not in 'public'

-- Merge users from kina to public (avoid duplicates by email)
INSERT INTO public.users (
    id, email, password, full_name, role, is_active, 
    created_at, last_login, status
)
SELECT 
    id, email, password, full_name, role, is_active,
    created_at, last_login, status
FROM kina.users
WHERE NOT EXISTS (
    SELECT 1 FROM public.users 
    WHERE public.users.email = kina.users.email
)
ON CONFLICT (email) DO NOTHING;

-- Merge bookings from kina to public
INSERT INTO public.bookings (
    id, guest_name, guest_email, guest_phone, room_type,
    check_in, check_out, status, created_by, created_at,
    updated_at, guest_count, extra_guest_charge, adults,
    kids, visit_time, cottage, entrance_fee, cottage_fee,
    start_time, end_time, booking_time, payment_status,
    payment_method, payment_transaction_id, payment_gateway,
    payment_date, payment_amount
)
SELECT 
    id, guest_name, guest_email, guest_phone, room_type,
    check_in, check_out, status, created_by, created_at,
    updated_at, guest_count, extra_guest_charge, adults,
    kids, visit_time, cottage, entrance_fee, cottage_fee,
    start_time, end_time, booking_time, payment_status,
    payment_method, payment_transaction_id, payment_gateway,
    payment_date, payment_amount
FROM kina.bookings
WHERE NOT EXISTS (
    SELECT 1 FROM public.bookings 
    WHERE public.bookings.id = kina.bookings.id
)
ON CONFLICT (id) DO NOTHING;

-- Merge rooms from kina to public
INSERT INTO public.rooms (
    id, room_number, room_type_id, floor, status,
    maintenance_notes, last_cleaned, created_at, updated_at,
    capacity, room_type, price, description, is_active
)
SELECT 
    id, room_number, room_type_id, floor, status,
    maintenance_notes, last_cleaned, created_at, updated_at,
    capacity, room_type, price, description, is_active
FROM kina.rooms
WHERE NOT EXISTS (
    SELECT 1 FROM public.rooms 
    WHERE public.rooms.id = kina.rooms.id
)
ON CONFLICT (id) DO NOTHING;

-- Merge audit_logs from kina to public
INSERT INTO public.audit_logs (
    id, user_id, action, table_name, record_id,
    old_values, new_values, ip_address, user_agent, created_at
)
SELECT 
    id, user_id, action, table_name, record_id,
    old_values, new_values, ip_address, user_agent, created_at
FROM kina.audit_logs
WHERE NOT EXISTS (
    SELECT 1 FROM public.audit_logs 
    WHERE public.audit_logs.id = kina.audit_logs.id
)
ON CONFLICT (id) DO NOTHING;

-- Merge email_logs from kina to public
INSERT INTO public.email_logs (
    id, recipient, subject, status, error_message, sent_at
)
SELECT 
    id, recipient, subject, status, error_message, sent_at
FROM kina.email_logs
WHERE NOT EXISTS (
    SELECT 1 FROM public.email_logs 
    WHERE public.email_logs.id = kina.email_logs.id
)
ON CONFLICT (id) DO NOTHING;

-- Merge password_reset_otps from kina to public
INSERT INTO public.password_reset_otps (
    id, email, otp, expires_at, used, created_at
)
SELECT 
    id, email, otp, expires_at, used, created_at
FROM kina.password_reset_otps
WHERE NOT EXISTS (
    SELECT 1 FROM public.password_reset_otps 
    WHERE public.password_reset_otps.id = kina.password_reset_otps.id
)
ON CONFLICT (id) DO NOTHING;

-- Merge room_types from kina to public (if table exists)
INSERT INTO public.room_types (
    id, name, description, base_price, max_occupancy,
    amenities, images, is_active, created_at, updated_at
)
SELECT 
    id, name, description, base_price, max_occupancy,
    amenities, images, is_active, created_at, updated_at
FROM kina.room_types
WHERE NOT EXISTS (
    SELECT 1 FROM public.room_types 
    WHERE public.room_types.id = kina.room_types.id
)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- STEP 4: Verify Merge Results
-- ============================================

SELECT 
    'Merge Verification' as check_type,
    'users' as table_name,
    (SELECT COUNT(*) FROM public.users) as public_count,
    (SELECT COUNT(*) FROM kina.users) as kina_count,
    (SELECT COUNT(*) FROM public.users) - (SELECT COUNT(*) FROM kina.users) as difference
UNION ALL
SELECT 
    'Merge Verification',
    'bookings',
    (SELECT COUNT(*) FROM public.bookings),
    (SELECT COUNT(*) FROM kina.bookings),
    (SELECT COUNT(*) FROM public.bookings) - (SELECT COUNT(*) FROM kina.bookings)
UNION ALL
SELECT 
    'Merge Verification',
    'rooms',
    (SELECT COUNT(*) FROM public.rooms),
    (SELECT COUNT(*) FROM kina.rooms),
    (SELECT COUNT(*) FROM public.rooms) - (SELECT COUNT(*) FROM kina.rooms);

-- ============================================
-- STEP 5: Drop 'kina' Schema Tables (OPTIONAL - after verification)
-- ============================================
-- ⚠️  WARNING: Only run this AFTER verifying merge was successful
-- ⚠️  This will DELETE all tables in 'kina' schema

-- Uncomment to drop kina schema tables:
/*
DROP TABLE IF EXISTS kina.booking_items CASCADE;
DROP TABLE IF EXISTS kina.bookings CASCADE;
DROP TABLE IF EXISTS kina.reservations_calendar CASCADE;
DROP TABLE IF EXISTS kina.packages CASCADE;
DROP TABLE IF EXISTS kina.rooms CASCADE;
DROP TABLE IF EXISTS kina.room_types CASCADE;
DROP TABLE IF EXISTS kina.admin_settings CASCADE;
DROP TABLE IF EXISTS kina.audit_logs CASCADE;
DROP TABLE IF EXISTS kina.email_logs CASCADE;
DROP TABLE IF EXISTS kina.password_reset_otps CASCADE;
DROP TABLE IF EXISTS kina.payments CASCADE;
DROP TABLE IF EXISTS kina.users CASCADE;
*/

-- ============================================
-- STEP 6: Create Schema Alias (Alternative Approach)
-- ============================================
-- Instead of dropping, create a view that points to public schema

-- Create synonyms/views pointing to public schema
-- This allows code using 'kina' schema to still work
CREATE OR REPLACE VIEW kina.users AS SELECT * FROM public.users;
CREATE OR REPLACE VIEW kina.bookings AS SELECT * FROM public.bookings;
CREATE OR REPLACE VIEW kina.rooms AS SELECT * FROM public.rooms;
CREATE OR REPLACE VIEW kina.audit_logs AS SELECT * FROM public.audit_logs;
CREATE OR REPLACE VIEW kina.email_logs AS SELECT * FROM public.email_logs;
CREATE OR REPLACE VIEW kina.password_reset_otps AS SELECT * FROM public.password_reset_otps;

-- For tables that might not exist in public yet:
-- CREATE OR REPLACE VIEW kina.room_types AS SELECT * FROM public.room_types;
-- CREATE OR REPLACE VIEW kina.packages AS SELECT * FROM public.packages;
-- CREATE OR REPLACE VIEW kina.booking_items AS SELECT * FROM public.booking_items;

-- ============================================
-- ✅ COMPLETE
-- ============================================
-- After running:
-- 1. Verify data merged correctly
-- 2. Update backend code to use only 'public' schema
-- 3. Test all functionality
-- 4. Optionally drop 'kina' schema tables after confirming everything works

