# Database Schema Conflict - Executive Summary

## ⚠️ CRITICAL ISSUE IDENTIFIED

The system has **TWO INCOMPATIBLE DATABASE SCHEMAS** that cannot work together:

### 1. Guest System Schema
- **Users Table**: References `auth.users` (Supabase Auth), customer-focused
- **Bookings Table**: References `packages`, uses `booking_items`, customer bookings
- **Purpose**: Guest-facing booking website

### 2. Admin/Dashboard System Schema  
- **Users Table**: Standalone with bcrypt passwords, admin/staff only
- **Bookings Table**: Manual bookings with guest info embedded, no package references
- **Purpose**: Admin/staff management dashboard

## Key Differences

| Aspect | Guest Schema | Admin Schema |
|--------|--------------|--------------|
| **User Authentication** | Supabase Auth | bcrypt passwords in `users` table |
| **User Table** | References `auth.users(id)` | Standalone UUID |
| **Bookings ID Type** | SERIAL (INTEGER) | UUID |
| **Bookings Structure** | Links to `packages` table | Embedded guest details |
| **Schema Name** | `public` (default) | `public` (but code uses `kina`) |

## Current State

✅ **Fixed**: Schema name mismatch (`kina` → `public` in code)

❌ **Unresolved**: Two incompatible table structures for:
- `users` table (customer vs admin/staff)
- `bookings` table (package-based vs manual)

## Impact

- ✅ Admin/staff login works (uses admin schema `users` table)
- ✅ Guest registration works (uses Supabase Auth)
- ⚠️  **Bookings are split** - guest bookings vs admin bookings use different structures
- ⚠️  **No unified view** of all bookings possible

## Recommendation

**Option 1**: Keep separate systems (current state)
- Guest bookings: Use `bookings` + `packages` + `booking_items` (guest schema)
- Admin bookings: Use `bookings` with embedded data (admin schema)
- Requires: Separate `bookings` tables OR unified table with all fields

**Option 2**: Unified schema (future)
- Merge both schemas into one unified structure
- Requires: Major migration script

**Current Recommendation**: Document the separation clearly and ensure code uses correct tables for each use case.

---

**Status**: Schema name fixed. Table structure conflict documented. System currently works but has two separate booking systems.

