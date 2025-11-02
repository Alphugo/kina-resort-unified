# Database Schema Analysis - Critical Issues Found

## 🚨 CRITICAL FINDING: Schema Mismatch and Incompatibility

The system has **TWO INCOMPATIBLE DATABASE SCHEMAS** that cannot coexist:

---

## Schema Comparison

### 1. **Guest System Schema** (`server/supabase-setup.sql`)

**Tables:**
- `public.users`
  - `id UUID` → References `auth.users(id)` (Supabase Auth)
  - `email TEXT`
  - `first_name TEXT`
  - `last_name TEXT`
  - `member_since TIMESTAMP`
  - `loyalty_points INTEGER`
  - `total_bookings INTEGER`
  - ❌ **NO `password` column** (uses Supabase Auth)
  - ❌ **NO `role` column** (customer-only)

- `public.bookings`
  - `id SERIAL PRIMARY KEY`
  - `user_id UUID` → References `users(id)`
  - `package_id INTEGER` → References `packages(id)`
  - `check_in DATE`
  - `check_out DATE`
  - `guests INTEGER`
  - `status TEXT`
  - ❌ **NO `guest_name`, `guest_email`, `guest_phone` columns**
  - ❌ **NO `room_type`, `booking_time`, `cottage` columns**

- `public.packages`
  - `id SERIAL PRIMARY KEY`
  - `title TEXT`
  - `category TEXT` (rooms, cottages, function-halls)
  - `price TEXT`
  - `capacity INTEGER`
  - `description TEXT`
  - `image_url TEXT`

- `public.booking_items`
  - `id SERIAL PRIMARY KEY`
  - `booking_id INTEGER` → References `bookings(id)`
  - `item_type TEXT` (room, cottage, function-hall)
  - `item_id TEXT`
  - `guest_name TEXT`
  - `adults INTEGER`
  - `children INTEGER`

- `public.reservations_calendar`
  - Tracks availability by package and date

**Purpose:** Guest-facing booking system with Supabase Auth integration

---

### 2. **Admin/Dashboard System Schema** (`SETUP-DATABASE.sql`, `kina-dashboard-main/database-schema.sql`)

**Tables:**
- `users`
  - `id UUID PRIMARY KEY` → **NO reference to auth.users**
  - `email VARCHAR(255)`
  - `password VARCHAR(255)` → **bcrypt hashed**
  - `full_name VARCHAR(255)`
  - `role VARCHAR(50)` → 'admin' or 'staff'
  - `is_active BOOLEAN`
  - `created_at TIMESTAMP`
  - `last_login TIMESTAMP`
  - ❌ **NO `first_name`, `last_name`, `member_since`, `loyalty_points` columns**

- `bookings`
  - `id UUID PRIMARY KEY`
  - `guest_name VARCHAR(255)`
  - `guest_email VARCHAR(255)`
  - `guest_phone VARCHAR(50)`
  - `room_type VARCHAR(50)`
  - `check_in DATE`
  - `check_out DATE`
  - `booking_time VARCHAR(50)`
  - `status VARCHAR(50)`
  - `guest_count INTEGER`
  - `adults INTEGER`
  - `kids INTEGER`
  - `cottage VARCHAR(50)`
  - `entrance_fee DECIMAL(10, 2)`
  - `cottage_fee DECIMAL(10, 2)`
  - `created_by UUID` → References `users(id)`
  - ❌ **NO `user_id`, `package_id`, `guests` columns**
  - ❌ **NO reference to packages**

- `rooms`
  - `id UUID PRIMARY KEY`
  - `room_number VARCHAR(50)`
  - `room_type VARCHAR(50)`
  - `status VARCHAR(50)`
  - `price DECIMAL(10, 2)`
  - `description TEXT`
  - `is_active BOOLEAN`

- `audit_logs`
  - Logs admin/staff actions

- `email_logs`
  - Logs sent emails

- `password_reset_otps`
  - Password reset functionality

**Purpose:** Admin/staff dashboard system with separate user management

---

## Schema Conflicts

### ❌ **`users` Table Conflict**
| Feature | Guest Schema | Admin Schema |
|---------|--------------|--------------|
| Primary Key | References `auth.users(id)` | Standalone UUID |
| Password | Supabase Auth (no column) | bcrypt hash column |
| User Type | Customers only | Admin/Staff only |
| Columns | `first_name`, `last_name`, `member_since`, `loyalty_points` | `full_name`, `role`, `is_active` |

**These cannot be the same table!**

### ❌ **`bookings` Table Conflict**
| Feature | Guest Schema | Admin Schema |
|---------|--------------|--------------|
| ID Type | SERIAL (INTEGER) | UUID |
| User Reference | `user_id` → customer from `auth.users` | `created_by` → admin/staff |
| Package Reference | `package_id` → references `packages` | ❌ None |
| Guest Info | Separate `booking_items` table | Embedded in `bookings` table |
| Fields | `guests` (count) | `guest_name`, `guest_email`, `guest_phone`, `room_type`, `cottage` |

**Completely different data model!**

---

## Current Code Expectations

Based on `server/db/supabaseClient.js`, the code expects:
```javascript
schema: 'kina'
```

But all SQL files create tables in `public` schema (default).

---

## Impact Assessment

### What Works Currently:
1. ✅ Admin/Staff login uses `users` table (admin schema)
2. ✅ Guest customer registration uses Supabase Auth (separate from `users` table)
3. ⚠️  These are **two separate user systems**!

### What's Broken:
1. ❌ **Guest bookings** expect `packages` and `booking_items` tables
2. ❌ **Admin bookings** expect different `bookings` table structure
3. ❌ **No unified booking system** - data is split between two incompatible schemas
4. ⚠️  Schema name mismatch (`kina` vs `public`)

---

## Recommended Solution

### Option 1: **Unified Schema** (Recommended)
Create a unified schema that supports both:

```sql
-- Unified users table (supports both customer and admin/staff)
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  -- Customer fields (from auth.users)
  first_name TEXT,
  last_name TEXT,
  member_since TIMESTAMP,
  loyalty_points INTEGER DEFAULT 0,
  total_bookings INTEGER DEFAULT 0,
  -- Admin/Staff fields
  password VARCHAR(255), -- NULL for customers (use Supabase Auth)
  full_name VARCHAR(255), -- Alternative to first_name + last_name
  role VARCHAR(50) CHECK (role IN ('customer', 'admin', 'staff')),
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Unified bookings table
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- User reference (can be customer or admin)
  user_id UUID REFERENCES users(id),
  created_by UUID REFERENCES users(id), -- Admin who created (for manual bookings)
  -- Guest information
  guest_name VARCHAR(255),
  guest_email VARCHAR(255),
  guest_phone VARCHAR(50),
  -- Package reference (for customer bookings)
  package_id INTEGER REFERENCES packages(id),
  -- Dates
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  -- Booking details
  guests INTEGER,
  guest_count INTEGER DEFAULT 1,
  adults INTEGER DEFAULT 0,
  kids INTEGER DEFAULT 0,
  children INTEGER DEFAULT 0,
  -- Item type (legacy support)
  room_type VARCHAR(50),
  booking_time VARCHAR(50),
  visit_time VARCHAR(20),
  cottage VARCHAR(50),
  -- Pricing
  extra_guest_charge DECIMAL(10, 2) DEFAULT 0,
  entrance_fee DECIMAL(10, 2) DEFAULT 0,
  cottage_fee DECIMAL(10, 2) DEFAULT 0,
  -- Status
  status TEXT DEFAULT 'pending',
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Option 2: **Separate Schemas** (Complex)
- Keep guest system in `public` schema
- Move admin system to `kina` schema
- Requires schema prefixing in all queries

---

## Immediate Actions Required

1. **Fix Schema Name Mismatch**
   - Remove `schema: 'kina'` from `supabaseClient.js` OR
   - Create tables in `kina` schema

2. **Decide on Unified vs Separate Systems**
   - If unified: Create migration script to merge schemas
   - If separate: Update code to use correct tables

3. **Update Backend Code**
   - Ensure all queries match the actual schema
   - Fix table name references
   - Update join conditions

---

## Files That Need Updates

- `server/db/supabaseClient.js` - Schema name configuration
- `server/routes/auth.js` - User table queries
- `server/routes/bookings.js` - Booking table queries
- `SETUP-DATABASE.sql` - Consolidate into single schema
- All migration files - Ensure they target correct schema

---

**Status**: ⚠️ **CRITICAL** - System uses incompatible schemas. Must be resolved before production use.

