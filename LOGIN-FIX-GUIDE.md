# Fix 401 Unauthorized Login Error - Step by Step Guide

## Problem
Getting "401 Unauthorized" or "Invalid email or password" when trying to log in.

## Root Cause
The database doesn't have any users yet, or the credentials you're using don't exist.

## Solution: Create Test Users

### Step 1: Access Supabase Dashboard

1. Go to https://supabase.com/dashboard
2. Select your project: `gjaskifzrqjcesdnnqpa`
3. Click on **"SQL Editor"** in the left sidebar

### Step 2: Run the Test Users SQL

1. Copy the contents of `CREATE-TEST-USERS.sql` 
2. Paste into Supabase SQL Editor
3. Click **"Run"** button (or press F5)

You should see: "Success. 2 rows returned"

### Step 3: Verify Users Were Created

1. In Supabase Dashboard, go to **"Table Editor"**
2. Click on **"users"** table
3. You should see two users:
   - `admin@kinaresort.com` (role: admin)
   - `staff@kinaresort.com` (role: staff)

### Step 4: Test Login

#### For Admin Login:
1. Go to: http://192.168.100.14:3000/admin/login.html
2. Select **"Admin"** user type
3. Enter:
   - **Email**: `admin@kinaresort.com`
   - **Password**: `password123`
4. Click Login

#### For Staff Login:
1. Go to: http://192.168.100.14:3000/admin/login.html
2. Select **"Staff"** user type
3. Enter:
   - **Email**: `staff@kinaresort.com`
   - **Password**: `password123`
4. Click Login

#### For Customer Login (Guest):
1. Go to: http://192.168.100.14:3000
2. Click "Login" in the navigation
3. Register a new account first, OR use a customer account created in Supabase Auth

## Troubleshooting

### Still Getting 401 Error?

1. **Check Database Connection**:
   - Verify `.env` has correct `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
   - Check server console for database connection errors

2. **Verify User Exists**:
   - In Supabase: Table Editor → users table
   - Check if email exists and `is_active = true`

3. **Check Password Hash**:
   - Admin/Staff passwords use bcrypt
   - Make sure you're using the exact password: `password123`

4. **Verify User Type**:
   - Admin login must use `userType: 'admin'` in request
   - Staff login must use `userType: 'staff'` in request
   - Customer login should NOT send `userType`

5. **Check Server Logs**:
   - Look at server console when you try to login
   - Should see detailed error messages

### Database Not Connected?

If you see database errors, check:
1. `.env` file has `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
2. `USE_MOCK_DB=false` in `.env`
3. Server console shows: `✅ Supabase connection successful`

## Quick Test Script

Run this in browser console (F12) to test API:

```javascript
// Test login API
fetch('http://192.168.100.14:3000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    email: 'admin@kinaresort.com',
    password: 'password123',
    userType: 'admin'
  })
})
.then(r => r.json())
.then(console.log)
.catch(console.error);
```

Should return: `{success: true, message: "Login successful", user: {...}, redirectPath: "/admin/admin-dashboard.html"}`

## Create Your Own Admin User

If you want to create a custom admin user with your own password:

1. Generate bcrypt hash for your password (use online tool or Node.js)
2. Run in Supabase SQL Editor:

```sql
INSERT INTO users (email, password, full_name, role, is_active) 
VALUES (
    'your-email@example.com',
    '$2a$10$YOUR_BCRYPT_HASH_HERE', -- Replace with your bcrypt hash
    'Your Name',
    'admin',
    true
);
```

## Notes

- **Admin/Staff** users are stored in `users` table with bcrypt passwords
- **Customer** users are stored in Supabase Auth (different system)
- Make sure `SUPABASE_SERVICE_ROLE_KEY` is the **service_role** key, not the anon key
- Password: `password123` works for both admin and staff test accounts

