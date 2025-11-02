-- ============================================
-- CREATE TEST USERS FOR KINA RESORT SYSTEM
-- Run this in Supabase SQL Editor
-- ============================================

-- Step 1: Make sure users table exists
-- (If not, run the main database schema first)

-- Step 2: Create Admin User
-- Password: password123
INSERT INTO users (email, password, full_name, role, is_active, created_at) 
VALUES (
    'admin@kinaresort.com',
    '$2a$10$rSBNp9OWL3HqJ8jKLJ2nJeCqJZK2sXnPZXfUrUOjKb8VpKbCZJQO2', -- bcrypt hash of "password123"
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
    full_name = 'Admin User';

-- Step 3: Create Staff User  
-- Password: password123
INSERT INTO users (email, password, full_name, role, is_active, created_at) 
VALUES (
    'staff@kinaresort.com',
    '$2a$10$rSBNp9OWL3HqJ8jKLJ2nJeCqJZK2sXnPZXfUrUOjKb8VpKbCZJQO2', -- bcrypt hash of "password123"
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
    full_name = 'Staff User';

-- Step 4: Verify users were created
SELECT email, full_name, role, is_active, created_at 
FROM users 
WHERE email IN ('admin@kinaresort.com', 'staff@kinaresort.com');

-- ============================================
-- ✅ Test Credentials:
-- ============================================
-- Admin Login:
--   Email: admin@kinaresort.com
--   Password: password123
--   User Type: admin
--
-- Staff Login:
--   Email: staff@kinaresort.com
--   Password: password123
--   User Type: staff
-- ============================================

