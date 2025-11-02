# Quick Fix: 401 Login Error

## The Problem
You're getting "401 Unauthorized" because:
1. **No users exist in the database yet** (most common)
2. **Database tables not created** 
3. **Wrong Supabase credentials**

## Quick Solution (3 Steps)

### Step 1: Setup Database Tables (If Not Done Yet)

**First, check if tables exist:**
1. Go to Supabase Dashboard → **Table Editor**
2. Check if `users` table exists

**If tables don't exist**, run `SETUP-DATABASE.sql` first (creates all tables + test users).

**If tables exist**, skip to creating test users below.

### Step 2: Create Test Users in Supabase

1. **Go to Supabase Dashboard**: https://supabase.com/dashboard/project/gjaskifzrqjcesdnnqpa
2. **Click "SQL Editor"** in left sidebar
3. **Copy and paste this SQL**:

```sql
-- Create Admin User (password: password123)
INSERT INTO users (email, password, full_name, role, is_active, created_at) 
VALUES (
    'admin@kinaresort.com',
    '$2a$10$rSBNp9OWL3HqJ8jKLJ2nJeCqJZK2sXnPZXfUrUOjKb8VpKbCZJQO2',
    'Admin User',
    'admin',
    true,
    NOW()
)
ON CONFLICT (email) DO UPDATE 
SET password = EXCLUDED.password, role = 'admin', is_active = true;

-- Create Staff User (password: password123)
INSERT INTO users (email, password, full_name, role, is_active, created_at) 
VALUES (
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

4. **Click "Run"** button
5. **Verify**: Should see "Success. 2 rows returned"

### Step 3: Restart Your Server

```bash
# Stop current server (Ctrl+C), then:
npm run dev
```

You should see: `✅ Supabase connection successful`

### Step 4: Test Login

**Admin Login:**
- URL: http://192.168.100.14:3000/admin/login.html
- Select: **Admin**
- Email: `admin@kinaresort.com`
- Password: `password123`

**Staff Login:**
- URL: http://192.168.100.14:3000/admin/login.html
- Select: **Staff**
- Email: `staff@kinaresort.com`
- Password: `password123`

## Still Not Working?

### Check 1: Verify Users Were Created

1. In Supabase: **Table Editor** → **users** table
2. Should see 2 users with emails: `admin@kinaresort.com` and `staff@kinaresort.com`
3. Both should have `is_active = true`

### Check 2: Verify Environment Variables

Your `.env` should have:
```env
SUPABASE_URL=https://gjaskifzrqjcesdnnqpa.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (the long key)
USE_MOCK_DB=false
```

### Check 3: Check Server Console

When you try to login, server console should show:
- If user not found: `Login attempt with non-existent email: [email]`
- If database error: `Database error during login: [error details]`

### Check 4: Test Database Connection

Run in Supabase SQL Editor:
```sql
SELECT email, role, is_active FROM users WHERE email IN ('admin@kinaresort.com', 'staff@kinaresort.com');
```

Should return 2 rows.

## Test Credentials Summary

| Type | Email | Password | UserType |
|------|-------|----------|----------|
| Admin | admin@kinaresort.com | password123 | admin |
| Staff | staff@kinaresort.com | password123 | staff |

## About the OpenRouter 401 Error

The `openrouter.ai` 401 error is from the **AI chat feature** (optional). It's safe to ignore if you're not using AI features. To disable it, the `FEATURE_FLAGS.ai` is already set to `false` in the config.

The login 401 error is separate and should be fixed by creating the test users above.

