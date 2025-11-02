# 🚨 URGENT: Login Fix for Client Delivery

## Current Issue
**Error**: `401 Unauthorized - Invalid email or password`
**Status**: Server is running, but login fails

---

## ⚡ IMMEDIATE FIX (5 minutes)

### Step 1: Create Test Users in Database (2 minutes)

**Run this SQL in Supabase SQL Editor:**

```sql
-- Create Admin User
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
SET password = EXCLUDED.password, role = 'admin', is_active = true;

-- Create Staff User  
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
SET password = EXCLUDED.password, role = 'staff', is_active = true;
```

**Or use the file**: `QUICK-FIX-LOGIN.sql`

---

### Step 2: Test Credentials

**Admin Login** (via `/admin/login.html`):
- Email: `admin@kinaresort.com`
- Password: `password123`
- Role: Select "Admin"

**Staff Login** (via `/admin/login.html`):
- Email: `staff@kinaresort.com`
- Password: `password123`
- Role: Select "Staff"

**Customer Login** (via guest site):
- Must register first via `/register`
- Or use Supabase Auth users

---

### Step 3: Verify Server is Running

**Check server console for:**
```
🚀 Kina Resort Unified Server running on http://0.0.0.0:3000
✅ Database connection successful (using Supabase)
```

**If not running:**
```powershell
cd C:\Users\Acer\Desktop\EMERGE
npm start
```

---

## 🔍 Why Login is Failing

The login endpoint expects:
1. **Admin/Staff**: Users with `password` field in `users` table
2. **Customers**: Users created via Supabase Auth (no password field)

**Current Issue**: Test users may not exist in database after schema migration.

---

## ✅ Verification Checklist

- [ ] Run `QUICK-FIX-LOGIN.sql` in Supabase
- [ ] Verify users exist: Check Supabase table `users`
- [ ] Server is running (check console)
- [ ] Try admin login: `admin@kinaresort.com` / `password123`
- [ ] Try staff login: `staff@kinaresort.com` / `password123`

---

## 🎯 Quick Test

**Open browser console and run:**
```javascript
fetch('http://localhost:3000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'admin@kinaresort.com',
    password: 'password123',
    userType: 'admin'
  })
})
.then(r => r.json())
.then(data => console.log('Login result:', data))
.catch(err => console.error('Error:', err));
```

**Expected**: `{ success: true, user: {...} }`

---

## 📝 For Client Delivery

**Test Accounts:**
- Admin: `admin@kinaresort.com` / `password123`
- Staff: `staff@kinaresort.com` / `password123`

**Important**: Change these passwords before production!

---

**Status**: Ready to fix - Just run the SQL and test!

