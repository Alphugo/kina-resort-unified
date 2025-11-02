# 🚨 FINAL FIX - "Invalid credentials" Error

## Error You're Seeing
```
❌ FAILED: Invalid credentials
POST http://localhost:3000/api/auth/login 401 (Unauthorized)
```

## ✅ What This Means
- ✅ Server is running and reachable
- ✅ Login endpoint is working
- ❌ Authentication is failing (user doesn't exist OR wrong credentials)

---

## 🔧 SOLUTION (2 Steps)

### STEP 1: Create Users in Database (MUST DO FIRST)

**Open Supabase → SQL Editor → Run this:**

```sql
-- Check if users exist first
SELECT email, role, is_active, 
       CASE WHEN password IS NULL THEN 'NO PASSWORD' 
            WHEN password LIKE '$2a$10$%' THEN 'HAS PASSWORD (BCRYPT)'
            ELSE 'HAS PASSWORD (OTHER)' END as password_status
FROM public.users 
WHERE email IN ('admin@kinaresort.com', 'staff@kinaresort.com');

-- Create/Update Admin User
INSERT INTO public.users (id, email, password, full_name, role, is_active, created_at) 
VALUES (
    gen_random_uuid(),
    'admin@kinaresort.com',
    '$2a$10$rSBNp9OWL3HqJ8jKLJ2nJeCqJZK2sXnPZXfUrUOjKb8VpKbCZJQO2', -- password123
    'Admin User',
    'admin',
    true,
    NOW()
)
ON CONFLICT (email) DO UPDATE 
SET 
    password = EXCLUDED.password,
    role = 'admin',
    is_active = true,
    full_name = EXCLUDED.full_name,
    updated_at = NOW();

-- Create/Update Staff User
INSERT INTO public.users (id, email, password, full_name, role, is_active, created_at) 
VALUES (
    gen_random_uuid(),
    'staff@kinaresort.com',
    '$2a$10$rSBNp9OWL3HqJ8jKLJ2nJeCqJZK2sXnPZXfUrUOjKb8VpKbCZJQO2', -- password123
    'Staff User',
    'staff',
    true,
    NOW()
)
ON CONFLICT (email) DO UPDATE 
SET 
    password = EXCLUDED.password,
    role = 'staff',
    is_active = true,
    full_name = EXCLUDED.full_name,
    updated_at = NOW();

-- Verify after creation
SELECT email, role, is_active, 
       LENGTH(password) as password_length,
       LEFT(password, 10) as password_start
FROM public.users 
WHERE email IN ('admin@kinaresort.com', 'staff@kinaresort.com');
```

**Expected Result**: Should show 2 rows with `password_start = '$2a$10$rSB'`

---

### STEP 2: Test Login with Correct Parameters

**⚠️ CRITICAL**: Must include `userType` in the request!

**Run this in browser console:**

```javascript
fetch('http://localhost:3000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    email: 'admin@kinaresort.com',
    password: 'password123',
    userType: 'admin'  // ⬅️ THIS IS REQUIRED!
  })
})
.then(r => r.json())
.then(data => {
  if (data.success) {
    console.log('✅ SUCCESS!', data);
  } else {
    console.log('❌ FAILED:', data.error);
  }
});
```

**Or use the login page:**
1. Go to: `http://localhost:3000/admin/login.html`
2. Click: "Admin" button
3. Email: `admin@kinaresort.com`
4. Password: `password123`
5. Click: "Login"

---

## 🔍 Debugging - Check Server Logs

**When you try to login, check your server console. You should see:**

```
[Login] Request received: { email: 'adm***', hasPassword: true, userType: 'admin' }
[Login] Routing to admin/staff login handler
[Admin/Staff Login] Attempt: email=admin@kinaresort.com, userType=admin
[Admin/Staff Login] User lookup result: { found: true, userId: '...', role: 'admin' }
[Admin/Staff Login] Verifying password for user: admin@kinaresort.com
[Admin/Staff Login] Password valid: true  ⬅️ Should be TRUE
[Admin/Staff Login] Session created
```

**If you see `found: false`**: Users don't exist → Run STEP 1 SQL

**If you see `Password valid: false`**: Password hash mismatch → Run STEP 1 SQL again

---

## 📋 Complete Checklist

- [ ] ✅ Server is running (confirmed)
- [ ] ⬜ Run SQL in STEP 1 to create users
- [ ] ⬜ Verify users exist: `SELECT * FROM public.users WHERE email = 'admin@kinaresort.com';`
- [ ] ⬜ Check server logs during login attempt
- [ ] ⬜ Include `userType: 'admin'` in login request
- [ ] ⬜ Use correct login page: `/admin/login.html`

---

## 🎯 Quick Test

**After running SQL, test immediately:**

1. **Browser Console**: Run `DIAGNOSE-LOGIN-ERROR.js`
2. **Or manually**:
   ```javascript
   fetch('http://localhost:3000/api/auth/login', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     credentials: 'include',
     body: JSON.stringify({
       email: 'admin@kinaresort.com',
       password: 'password123',
       userType: 'admin'
     })
   }).then(r => r.json()).then(console.log);
   ```

**Expected**: `{ success: true, user: {...} }`

---

## 🆘 If Still Failing

**Check these in order**:

1. **Users exist?**
   ```sql
   SELECT email, role, is_active, password IS NOT NULL as has_password
   FROM public.users 
   WHERE email = 'admin@kinaresort.com';
   ```
   Should return 1 row with `has_password = true`

2. **Password hash correct?**
   ```sql
   SELECT password FROM public.users WHERE email = 'admin@kinaresort.com';
   ```
   Should start with: `$2a$10$rSBNp9OWL3Hq...`

3. **Server logs show what?**
   - Look for `[Admin/Staff Login]` messages
   - Check if `User lookup result: { found: ... }`

4. **Request includes userType?**
   - Check browser Network tab
   - Request body should have `"userType": "admin"`

---

**Most likely issue**: Users don't exist in database yet. **Run STEP 1 SQL immediately!**

