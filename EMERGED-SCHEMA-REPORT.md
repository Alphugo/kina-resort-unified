# Emerged/Unified Schema Report

## Overview

This report shows all tables and columns from both `public` and `kina` schemas, unified into a single view.

---

## How to Generate This Report

### Option 1: Run SQL Query in Supabase
1. Open Supabase SQL Editor
2. Run `FETCH-ALL-SCHEMAS-SQL.sql`
3. Review all sections to see complete schema details

### Option 2: Run Node.js Script
```bash
node fetch-all-schemas.js
```

This will generate `schema-fetch-report.json` with complete schema information.

---

## Schema Status

Based on previous checks:
- **`public` schema**: ✅ Active (10 tables)
- **`kina` schema**: ❌ No tables found (or not in use)

---

## Tables by Schema

### `public` Schema Tables

1. **users** - Unified user table
2. **bookings** - Unified bookings
3. **packages** - Guest packages
4. **booking_items** - Booking details
5. **rooms** - Admin room management
6. **reservations_calendar** - Availability calendar
7. **admin_settings** - Admin configuration
8. **audit_logs** - Action logging
9. **email_logs** - Email tracking
10. **password_reset_otps** - Password resets

### `kina` Schema Tables

*No tables found in `kina` schema*

---

## Complete Column Details

### Users Table (public schema)

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | UUID | NO | - | Primary key |
| email | TEXT | NO | - | Unique email |
| first_name | TEXT | YES | NULL | Customer first name |
| last_name | TEXT | YES | NULL | Customer last name |
| member_since | TIMESTAMP WITH TIME ZONE | YES | NOW() | Join date |
| loyalty_points | INTEGER | YES | 0 | Loyalty points |
| total_bookings | INTEGER | YES | 0 | Booking count |
| password | VARCHAR(255) | YES | NULL | Bcrypt hash (admin/staff) |
| full_name | VARCHAR(255) | YES | NULL | Full name (admin/staff) |
| role | VARCHAR(50) | YES | NULL | Role: customer/admin/staff |
| is_active | BOOLEAN | YES | true | Active status |
| last_login | TIMESTAMP WITH TIME ZONE | YES | NULL | Last login |
| created_at | TIMESTAMP WITH TIME ZONE | YES | NOW() | Created |
| updated_at | TIMESTAMP WITH TIME ZONE | YES | NOW() | Updated |

### Bookings Table (public schema)

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | UUID | NO | gen_random_uuid() | Primary key |
| user_id | UUID | YES | NULL | Customer reference |
| created_by | UUID | YES | NULL | Admin who created |
| package_id | INTEGER | YES | NULL | Package reference |
| guest_name | VARCHAR(255) | YES | NULL | Guest name |
| guest_email | VARCHAR(255) | YES | NULL | Guest email |
| guest_phone | VARCHAR(50) | YES | NULL | Guest phone |
| check_in | DATE | NO | - | Check-in date |
| check_out | DATE | NO | - | Check-out date |
| booking_time | VARCHAR(50) | YES | NULL | Booking time |
| visit_time | VARCHAR(20) | YES | NULL | Visit time |
| guests | INTEGER | YES | 1 | Total guests |
| guest_count | INTEGER | YES | 1 | Guest count |
| adults | INTEGER | YES | 0 | Adults |
| kids | INTEGER | YES | 0 | Kids |
| children | INTEGER | YES | 0 | Children |
| room_type | VARCHAR(50) | YES | NULL | Room type |
| cottage | VARCHAR(50) | YES | NULL | Cottage type |
| extra_guest_charge | DECIMAL(10,2) | YES | 0 | Extra charges |
| entrance_fee | DECIMAL(10,2) | YES | 0 | Entrance fee |
| cottage_fee | DECIMAL(10,2) | YES | 0 | Cottage fee |
| status | TEXT | NO | 'pending' | Booking status |
| created_at | TIMESTAMP WITH TIME ZONE | YES | NOW() | Created |
| updated_at | TIMESTAMP WITH TIME ZONE | YES | NOW() | Updated |

*(For complete details of all tables, run FETCH-ALL-SCHEMAS-SQL.sql)*

---

## Merged/Unified Schema Recommendations

### Current State
- All tables exist in `public` schema
- `kina` schema is not used (or empty)
- Backend code uses `public` schema (correct)

### Recommendations

1. **Use `public` schema** (already implemented)
   - All active tables are in `public`
   - Backend configured to use `public`

2. **Ignore `kina` schema** (if exists but empty)
   - No migration needed
   - No data loss

3. **If `kina` schema has tables**:
   - Review tables in `FETCH-ALL-SCHEMAS-SQL.sql` output
   - Decide: merge to `public` or keep separate
   - Create migration script if merging needed

---

## Next Steps

1. ✅ Run `FETCH-ALL-SCHEMAS-SQL.sql` in Supabase
2. ✅ Review the complete schema details
3. ✅ Compare `public` vs `kina` (if `kina` has tables)
4. ✅ Create migration script if merging needed
5. ✅ Update backend code if schema changes made

---

**Last Updated**: Run the SQL script to get latest schema details
**Schema Used**: `public` (confirmed active)
**Total Tables**: 10 (in `public` schema)

