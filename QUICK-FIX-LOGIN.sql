-- ============================================
-- QUICK FIX: Create Test Users for Login
-- Run this in Supabase SQL Editor immediately
-- ============================================

-- Check if users already exist
SELECT email, role, is_active 
FROM public.users 
WHERE email IN ('admin@kinaresort.com', 'staff@kinaresort.com');

-- Create Admin User (password: password123)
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

-- Create Staff User (password: password123)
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

-- Verify users were created
SELECT email, role, is_active, created_at 
FROM public.users 
WHERE email IN ('admin@kinaresort.com', 'staff@kinaresort.com');

SELECT '✅ Test users created/updated successfully!' as message;

