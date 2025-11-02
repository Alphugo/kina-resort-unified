# Database Setup Instructions

## Overview

This document explains how to set up the unified database schema that supports both the Guest booking system and the Admin/Staff dashboard.

## Quick Setup (Recommended)

1. **Open Supabase Dashboard**
   - Go to: https://supabase.com/dashboard
   - Select your project: `gjaskifzrqjcesdnnqpa`

2. **Open SQL Editor**
   - Click "SQL Editor" in the left sidebar
   - Click "New query"

3. **Run the Unified Schema**
   - Open `UNIFIED-DATABASE-SCHEMA.sql` in this repository
   - Copy the **ENTIRE** file contents
   - Paste into the Supabase SQL Editor
   - Click "Run" (or press Ctrl+Enter / Cmd+Enter)

4. **Verify Setup**
   - The script will run and show verification queries at the end
   - You should see:
     - "Tables created: 10"
     - "Test users created: 2"
     - "Packages inserted: 9"

## What This Schema Includes

### Tables Created:

1. **`users`** - Unified user table supporting:
   - Customers (via Supabase Auth) - uses `first_name`, `last_name`, `loyalty_points`
   - Admin/Staff (with passwords) - uses `password`, `full_name`, `role`

2. **`bookings`** - Unified bookings supporting:
   - Guest bookings (with `package_id`, `user_id`)
   - Admin manual bookings (with `guest_name`, `created_by`)

3. **`packages`** - Guest system packages (rooms, cottages, function halls)

4. **`booking_items`** - Individual items booked (for guest system)

5. **`rooms`** - Admin system room management

6. **`reservations_calendar`** - Availability calendar for packages

7. **`admin_settings`** - Admin configuration

8. **`audit_logs`** - Admin/staff action logging

9. **`email_logs`** - Email sending logs

10. **`password_reset_otps`** - Password reset functionality

## Schema Compatibility

This schema is designed to work with:
- ✅ Guest booking system (uses `packages`, `booking_items`)
- ✅ Admin/staff dashboard (uses `users` with passwords, `rooms`)
- ✅ Both systems can create bookings in the same `bookings` table
- ✅ Supabase Auth for customer registration
- ✅ Bcrypt passwords for admin/staff login

## Test Credentials

After running the schema, you can test login with:

**Admin:**
- Email: `admin@kinaresort.com`
- Password: `password123`

**Staff:**
- Email: `staff@kinaresort.com`
- Password: `password123`

## Important Notes

### Customer Registration Flow:

1. Customer registers via Supabase Auth (creates user in `auth.users`)
2. Backend should create corresponding record in `public.users`:
   ```sql
   INSERT INTO public.users (id, email, first_name, last_name, role)
   VALUES (auth_user_id, email, first_name, last_name, 'customer');
   ```

### Admin/Staff Login Flow:

1. Admin/staff logs in via `/api/auth/login` with `userType='admin'` or `userType='staff'`
2. Backend checks `public.users` table for email + password (bcrypt)
3. Creates session if credentials valid

### Bookings:

- **Guest bookings**: Set `user_id` (customer), `package_id` (selected package)
- **Admin bookings**: Set `created_by` (admin/staff), `guest_name`, `guest_email`, `room_type`
- Both can coexist in the same table

## Troubleshooting

### If tables already exist:

The script uses `CREATE TABLE IF NOT EXISTS`, so it's safe to run multiple times. However:

1. **If you want to start fresh:**
   ```sql
   -- WARNING: This deletes all data!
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

2. **If you want to keep existing data:**
   - The script will preserve existing data
   - New columns will be added if missing
   - Test users will be updated if they exist

### Schema Name:

- All tables are created in the `public` schema
- The backend code is configured to use `schema: 'public'`
- No need to specify schema prefix in queries

## Next Steps

After running the schema:

1. ✅ Verify test users exist (check Table Editor → users)
2. ✅ Verify packages exist (check Table Editor → packages)
3. ✅ Test admin login at: `http://your-server/admin/login.html`
4. ✅ Test guest registration (should create user in both `auth.users` and `public.users`)

## Support

If you encounter issues:

1. Check Supabase SQL Editor for error messages
2. Verify all environment variables are set correctly (`.env` file)
3. Check server logs for database connection errors
4. Review `DATABASE-SCHEMA-ANALYSIS.md` for schema details

---

**Status**: ✅ Ready to run in Supabase SQL Editor

