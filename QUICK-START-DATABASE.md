# Quick Start: Database Setup

## 🚀 Fast Setup (5 minutes)

### Step 1: Open Supabase SQL Editor
1. Go to: https://supabase.com/dashboard/project/gjaskifzrqjcesdnnqpa
2. Click **"SQL Editor"** in left sidebar
3. Click **"New query"**

### Step 2: Run the Schema
1. Open `UNIFIED-DATABASE-SCHEMA.sql` file
2. **Copy ALL contents** (Ctrl+A, Ctrl+C)
3. **Paste into Supabase SQL Editor** (Ctrl+V)
4. Click **"Run"** button (or Ctrl+Enter)

### Step 3: Verify
You should see verification results:
- ✅ Tables created: 10
- ✅ Test users created: 2 (admin, staff)
- ✅ Packages inserted: 9

### Step 4: Test Login
- Admin: `admin@kinaresort.com` / `password123`
- Staff: `staff@kinaresort.com` / `password123`

---

## What Gets Created

### Tables (10 total)
1. `users` - Unified (customers + admin/staff)
2. `bookings` - Unified (guest + admin bookings)
3. `packages` - Guest packages (9 pre-loaded)
4. `booking_items` - Guest booking details
5. `rooms` - Admin room management
6. `reservations_calendar` - Availability calendar
7. `admin_settings` - Configuration
8. `audit_logs` - Action logging
9. `email_logs` - Email tracking
10. `password_reset_otps` - Password resets

### Pre-loaded Data
- ✅ 9 packages (rooms, cottages, function halls)
- ✅ 2 test users (admin, staff)

---

## Troubleshooting

### Error: "relation already exists"
- Tables already created - this is OK
- Script uses `CREATE TABLE IF NOT EXISTS` (safe to run multiple times)

### Error: "violates unique constraint"
- Test users already exist - this is OK
- Script updates existing users if they exist

### Want to start fresh?
Run this first (⚠️ DELETES ALL DATA):
```sql
DROP TABLE IF EXISTS booking_items CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS reservations_calendar CASCADE;
DROP TABLE IF EXISTS packages CASCADE;
DROP TABLE IF EXISTS rooms CASCADE;
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS email_logs CASCADE;
DROP TABLE IF EXISTS password_reset_otps CASCADE;
DROP TABLE IF EXISTS admin_settings CASCADE;
DROP TABLE IF EXISTS users CASCADE;
```
Then run `UNIFIED-DATABASE-SCHEMA.sql` again.

---

## Next Steps

1. ✅ Verify in Table Editor that tables exist
2. ✅ Test admin login at `/admin/login.html`
3. ✅ Backend should now work with unified schema

---

**That's it!** Your database is ready. 🎉

