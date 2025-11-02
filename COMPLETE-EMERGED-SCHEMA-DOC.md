# Complete Emerged/Unified Schema Documentation

## Executive Summary

**Discovery**: Both `public` and `kina` schemas contain **identical tables** with the same structure.

**Tables Found**: 12 tables in both schemas
- `users` (9 columns)
- `bookings` (28 columns)
- `rooms` (14 columns)
- `audit_logs` (10 columns)
- `email_logs` (6 columns)
- `password_reset_otps` (6 columns)
- `room_types` (10 columns)
- `packages` (empty)
- `booking_items` (empty)
- `reservations_calendar` (empty)
- `admin_settings` (empty)
- `payments` (empty)

---

## Complete Table Schemas

### 1. users Table

**Columns (9 total):**
- `id` (string/UUID) - Primary key
- `email` (string) - Unique email
- `password` (string) - Bcrypt hash
- `full_name` (string) - Full name
- `role` (string) - User role
- `is_active` (boolean) - Active status
- `created_at` (string/Timestamp) - Creation time
- `last_login` (string/Timestamp) - Last login
- `status` (string) - Account status

**Exists in**: `public` ✅, `kina` ✅

---

### 2. bookings Table

**Columns (28 total):**
- `id` (string/UUID) - Primary key
- `guest_name` (string) - Guest name
- `guest_email` (string) - Guest email
- `guest_phone` (string) - Guest phone
- `room_type` (string) - Room type
- `check_in` (string/Date) - Check-in date
- `check_out` (string/Date) - Check-out date
- `status` (string) - Booking status
- `created_by` (string/UUID) - Creator ID
- `created_at` (string/Timestamp) - Creation time
- `updated_at` (string/Timestamp) - Update time
- `guest_count` (number) - Guest count
- `extra_guest_charge` (number) - Extra charges
- `adults` (number) - Adults count
- `kids` (number) - Kids count
- `visit_time` (object) - Visit time
- `cottage` (object) - Cottage selection
- `entrance_fee` (number) - Entrance fee
- `cottage_fee` (number) - Cottage fee
- `start_time` (object) - Start time
- `end_time` (object) - End time
- `booking_time` (object) - Booking time
- `payment_status` (string) - Payment status
- `payment_method` (object) - Payment method
- `payment_transaction_id` (object) - Transaction ID
- `payment_gateway` (object) - Payment gateway
- `payment_date` (object) - Payment date
- `payment_amount` (object) - Payment amount

**Exists in**: `public` ✅, `kina` ✅

---

### 3. rooms Table

**Columns (14 total):**
- `id` (string/UUID) - Primary key
- `room_number` (string) - Room number
- `room_type_id` (string/UUID) - Room type reference
- `floor` (number) - Floor number
- `status` (string) - Room status
- `maintenance_notes` (object) - Maintenance notes
- `last_cleaned` (object) - Last cleaned date
- `created_at` (string/Timestamp) - Creation time
- `updated_at` (string/Timestamp) - Update time
- `capacity` (object) - Capacity
- `room_type` (string) - Room type name
- `price` (object) - Price
- `description` (object) - Description
- `is_active` (boolean) - Active status

**Exists in**: `public` ✅, `kina` ✅

---

### 4. audit_logs Table

**Columns (10 total):**
- `id` (string/UUID) - Primary key
- `user_id` (object/UUID) - User ID
- `action` (string) - Action performed
- `table_name` (string) - Table affected
- `record_id` (string/UUID) - Record ID
- `old_values` (object) - Old values
- `new_values` (object) - New values
- `ip_address` (string) - IP address
- `user_agent` (string) - User agent
- `created_at` (string/Timestamp) - Creation time

**Exists in**: `public` ✅, `kina` ✅

---

### 5. email_logs Table

**Columns (6 total):**
- `id` (string/UUID) - Primary key
- `recipient` (string) - Recipient email
- `subject` (string) - Email subject
- `status` (string) - Send status
- `error_message` (object) - Error if failed
- `sent_at` (string/Timestamp) - Sent time

**Exists in**: `public` ✅, `kina` ✅

---

### 6. password_reset_otps Table

**Columns (6 total):**
- `id` (string/UUID) - Primary key
- `email` (string) - User email
- `otp` (string) - 6-digit OTP
- `expires_at` (string/Timestamp) - Expiration time
- `used` (boolean) - Used status
- `created_at` (string/Timestamp) - Creation time

**Exists in**: `public` ✅, `kina` ✅

---

### 7. room_types Table

**Columns (10 total):**
- `id` (string/UUID) - Primary key
- `name` (string) - Type name
- `description` (string) - Description
- `base_price` (number) - Base price
- `max_occupancy` (number) - Max occupancy
- `amenities` (object) - Amenities list
- `images` (object) - Image URLs
- `is_active` (boolean) - Active status
- `created_at` (string/Timestamp) - Creation time
- `updated_at` (string/Timestamp) - Update time

**Exists in**: `public` ✅, `kina` ✅

---

### 8-12. Empty Tables

These tables exist but have no data:
- `packages` - Exists in both schemas (empty)
- `booking_items` - Exists in both schemas (empty)
- `reservations_calendar` - Exists in both schemas (empty)
- `admin_settings` - Exists in both schemas (empty)
- `payments` - Exists in both schemas (empty)

---

## Recommendations

### Option 1: Use Only `public` Schema (Recommended)

**Action:**
1. Verify `public` schema has all necessary data
2. Update backend code to use only `public` (already done)
3. Create views in `kina` schema pointing to `public` (for backward compatibility)
4. Eventually drop `kina` schema tables

**Script**: `MERGED-UNIFIED-SCHEMA.sql` (Step 6 - Create Schema Alias)

### Option 2: Merge Data and Consolidate

**Action:**
1. Run data comparison queries (Step 1 in `MERGED-UNIFIED-SCHEMA.sql`)
2. Merge any missing data from `kina` to `public`
3. Drop `kina` schema tables

**Script**: `MERGED-UNIFIED-SCHEMA.sql` (Steps 1-4)

### Option 3: Keep Both (Not Recommended)

**Action:**
1. Keep both schemas synchronized
2. Update code to always write to both
3. Use `public` for reads

**Risk**: Data inconsistency, maintenance overhead

---

## Current Status

✅ **Backend Configuration**: Uses `public` schema (correct)  
✅ **Tables**: All tables exist in both schemas  
⚠️  **Duplication**: Same tables in both schemas (consolidation needed)

---

## Next Steps

1. **Run**: `FETCH-ALL-SCHEMAS-SQL.sql` in Supabase SQL Editor to see complete details
2. **Review**: Row counts in both schemas to determine which has more data
3. **Decide**: Which consolidation approach to use (Option 1 recommended)
4. **Execute**: Run appropriate steps from `MERGED-UNIFIED-SCHEMA.sql`
5. **Verify**: Confirm all data merged correctly
6. **Test**: Verify application still works after consolidation

---

## Files Created

1. **`fetch-all-schemas.js`** - Node.js script to fetch schemas
2. **`FETCH-ALL-SCHEMAS-SQL.sql`** - Complete SQL queries for Supabase
3. **`MERGED-UNIFIED-SCHEMA.sql`** - Migration script to consolidate schemas
4. **`COMPLETE-EMERGED-SCHEMA-DOC.md`** - This document
5. **`schema-fetch-report.json`** - JSON report with all schema details

---

**Last Updated**: Schema analysis complete  
**Status**: Both schemas identical, consolidation recommended

