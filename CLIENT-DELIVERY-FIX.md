# 🚨 URGENT CLIENT FIX - Login Issue

## Problem
Login failing with `401 Unauthorized - Invalid email or password`

## Root Cause
- Guest site login tries Supabase Auth (for customers)
- Admin/Staff users are in `users` table only (not Supabase Auth)
- User trying to login as admin/staff from wrong page

---

## ✅ IMMEDIATE FIX (2 minutes)

### Step 1: Create Test Users (Run in Supabase SQL Editor)

**Copy and paste this into Supabase SQL Editor:**

```sql
-- Create Admin User (password: password123)
INSERT INTO public.users (id, email, password, full_name, role, is_active, created_at) 
VALUES (
    gen_random_uuid(),
    'admin@kinaresort.com',
    '$2a$10$rSBNp9OWL3HqJ8jKLJ2nJeCqJZK2sXnPZXfUrUOjKb8VpKbCZJQO2',
    'Admin User',
    'admin',
    true,
    NOW()
)
ON CONFLICT (email) DO UPDATE 
SET password = EXCLUDED.password, role = 'admin', is_active = true, full_name = EXCLUDED.full_name;

-- Create Staff User (password: password123)
INSERT INTO public.users (id, email, password, full_name, role, is_active, created_at) 
VALUES (
    gen_random_uuid(),
    'staff@kinaresort.com',
    '$2a$10$rSBNp9OWL3HqJ8jKLJ2nJeCqJZK2sXnPZXfUrUOjKb8VpKbCZJQO2',
    'Staff User',
    'staff',
    true,
    NOW()
)
ON CONFLICT (email) DO UPDATE 
SET password = EXCLUDED.password, role = 'staff', is_active = true, full_name = EXCLUDED.full_name;
```

**File also available**: `QUICK-FIX-LOGIN.sql`

---

### Step 2: Use Correct Login Pages

**⚠️ IMPORTANT**: Admin/Staff must login from **ADMIN LOGIN PAGE**, not guest site!

**Admin/Staff Login**:
- URL: `http://localhost:3000/admin/login.html`
- Email: `admin@kinaresort.com` or `staff@kinaresort.com`
- Password: `password123`
- Select role: Admin or Staff

**Customer Login**:
- URL: `http://localhost:3000/` (guest site)
- Must register first via `/register`
- Uses Supabase Auth

---

### Step 3: Verify Server is Running

```powershell
# Check if running
Get-Process node

# If not running, start it:
cd C:\Users\Acer\Desktop\EMERGE
npm start
```

---

## 🎯 Quick Test

1. **Open**: `http://localhost:3000/admin/login.html`
2. **Select**: "Admin" or "Staff"
3. **Login**:
   - Email: `admin@kinaresort.com`
   - Password: `password123`
4. **Should redirect to**: Dashboard

---

## 📋 For Client Handoff

**Test Accounts**:
- Admin: `admin@kinaresort.com` / `password123`
- Staff: `staff@kinaresort.com` / `password123`

**Important URLs**:
- Guest Site: `http://localhost:3000/`
- Admin Login: `http://localhost:3000/admin/login.html`
- Admin Dashboard: `http://localhost:3000/admin/admin-dashboard.html`
- Staff Dashboard: `http://localhost:3000/admin/staff-dashboard.html`

**⚠️ Security Note**: Change passwords before production!

---

## ✅ Verification Checklist

- [ ] Run SQL to create test users
- [ ] Server running (`npm start`)
- [ ] Admin login works: `admin@kinaresort.com` / `password123`
- [ ] Staff login works: `staff@kinaresort.com` / `password123`
- [ ] Redirects to correct dashboard

---

**Status**: Ready to deploy after running SQL!

