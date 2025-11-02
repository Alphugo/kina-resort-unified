# Database Tables List

## Current Database Status

**Schema**: `public` (not `kina`)
**Total Tables**: 10

---

## Tables in `public` Schema

### 1. **`users`** ✅
- **Purpose**: Unified user table (customers + admin/staff)
- **Key Fields**: 
  - Customers: `id` (matches `auth.users.id`), `first_name`, `last_name`, `loyalty_points`
  - Admin/Staff: `password` (bcrypt), `full_name`, `role` ('admin'/'staff')

### 2. **`bookings`** ✅
- **Purpose**: Unified bookings (guest + admin bookings)
- **Key Fields**: `user_id`, `package_id`, `guest_name`, `check_in`, `check_out`, `status`

### 3. **`packages`** ✅
- **Purpose**: Guest system packages (rooms, cottages, function halls)
- **Key Fields**: `title`, `category`, `price`, `capacity`, `description`

### 4. **`booking_items`** ✅
- **Purpose**: Individual items booked (for guest system)
- **Key Fields**: `booking_id`, `item_type`, `item_id`, `guest_name`, `adults`, `children`

### 5. **`rooms`** ✅
- **Purpose**: Admin room management
- **Key Fields**: `room_number`, `room_type`, `status`, `price`

### 6. **`reservations_calendar`** ✅
- **Purpose**: Availability calendar for packages
- **Key Fields**: `package_id`, `date`, `reserved_count`

### 7. **`admin_settings`** ✅
- **Purpose**: Admin configuration
- **Key Fields**: `key`, `value` (JSONB)

### 8. **`audit_logs`** ✅
- **Purpose**: Admin/staff action logging
- **Key Fields**: `user_id`, `action`, `details`, `created_at`

### 9. **`email_logs`** ✅
- **Purpose**: Email sending logs
- **Key Fields**: `recipient`, `subject`, `status`, `sent_at`

### 10. **`password_reset_otps`** ✅
- **Purpose**: Password reset functionality
- **Key Fields**: `email`, `otp`, `expires_at`, `used`

---

## Schema Information

### `public` Schema ✅
- **Status**: Active (10 tables)
- **Used By**: Both guest and admin systems
- **Configuration**: Backend code uses `schema: 'public'`

### `kina` Schema ❌
- **Status**: Does not exist (no tables)
- **Note**: Code previously referenced `kina` schema but was fixed to use `public`

---

## Quick Commands

### List all tables (SQL):
```sql
SELECT table_schema, table_name
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_type = 'BASE TABLE'
ORDER BY table_name;
```

### Count tables:
```sql
SELECT COUNT(*) as table_count
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_type = 'BASE TABLE';
```

### Check specific table:
```sql
SELECT * FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'users'
ORDER BY ordinal_position;
```

---

## Verification

All tables from `UNIFIED-DATABASE-SCHEMA.sql` are present:
- ✅ users
- ✅ bookings
- ✅ packages
- ✅ booking_items
- ✅ rooms
- ✅ reservations_calendar
- ✅ admin_settings
- ✅ audit_logs
- ✅ email_logs
- ✅ password_reset_otps

**Status**: ✅ Database schema is complete and matches unified schema definition.

---

## Files Created

1. **`list-database-tables.js`** - Node.js script to list tables
2. **`LIST-TABLES-SQL.sql`** - SQL queries for Supabase SQL Editor
3. **`DATABASE-TABLES-LIST.md`** - This document

---

**Last Updated**: Tables verified and listed
**Schema**: `public` (confirmed correct)
**Total**: 10 tables

