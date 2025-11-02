-- ============================================
-- KINA RESORT - UNIFIED DATABASE SCHEMA
-- Supports both Guest and Admin/Staff systems
-- Run this in Supabase SQL Editor
-- ============================================

-- ============================================
-- STEP 1: Create Users Table (Unified)
-- Supports both Supabase Auth customers AND admin/staff with passwords
-- ============================================

CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  
  -- Customer fields (for Supabase Auth users)
  first_name TEXT,
  last_name TEXT,
  member_since TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  loyalty_points INTEGER DEFAULT 0,
  total_bookings INTEGER DEFAULT 0,
  
  -- Admin/Staff fields
  password VARCHAR(255), -- bcrypt hash (NULL for customers using Supabase Auth)
  full_name VARCHAR(255), -- Alternative to first_name + last_name for admin/staff
  role VARCHAR(50) CHECK (role IN ('customer', 'admin', 'staff')),
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP WITH TIME ZONE,
  
  -- Common fields
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Note on usage:
-- - Admin/Staff: Have password (bcrypt hash) and role ('admin' or 'staff')
-- - Customers: Have id matching auth.users(id), no password, role='customer' or NULL

-- ============================================
-- STEP 2: Create Packages Table (Guest System)
-- ============================================

CREATE TABLE IF NOT EXISTS public.packages (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('rooms', 'cottages', 'function-halls')),
  price TEXT NOT NULL,
  capacity INTEGER DEFAULT 10,
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- STEP 3: Create Bookings Table (Unified)
-- Supports both guest bookings (with package_id) and admin manual bookings
-- ============================================

CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- User references (can be customer or admin who created)
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL, -- Customer who booked (via Supabase Auth)
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL, -- Admin/staff who created (for manual bookings)
  
  -- Package reference (for guest bookings via packages)
  package_id INTEGER REFERENCES public.packages(id) ON DELETE SET NULL,
  
  -- Guest information (for both guest and admin bookings)
  guest_name VARCHAR(255),
  guest_email VARCHAR(255),
  guest_phone VARCHAR(50),
  
  -- Booking details
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  booking_time VARCHAR(50),
  visit_time VARCHAR(20) CHECK (visit_time IN ('morning', 'night')),
  
  -- Guest counts (multiple fields for compatibility)
  guests INTEGER DEFAULT 1, -- Total guests (guest system)
  guest_count INTEGER DEFAULT 1, -- Total guests (admin system)
  adults INTEGER DEFAULT 0,
  kids INTEGER DEFAULT 0,
  children INTEGER DEFAULT 0,
  
  -- Item types (admin system)
  room_type VARCHAR(50),
  cottage VARCHAR(50) CHECK (cottage IN ('tropahan', 'barkads', 'family')),
  
  -- Pricing
  extra_guest_charge DECIMAL(10, 2) DEFAULT 0,
  entrance_fee DECIMAL(10, 2) DEFAULT 0,
  cottage_fee DECIMAL(10, 2) DEFAULT 0,
  
  -- Status
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- STEP 4: Create Booking Items Table (Guest System)
-- Stores individual rooms/cottages/function-halls booked
-- ============================================

CREATE TABLE IF NOT EXISTS public.booking_items (
  id SERIAL PRIMARY KEY,
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('room', 'cottage', 'function-hall')),
  item_id TEXT NOT NULL,
  guest_name TEXT,
  adults INTEGER DEFAULT 0,
  children INTEGER DEFAULT 0,
  price_per_unit DECIMAL(10, 2),
  usage_date DATE, -- Specific date this item is used
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- STEP 5: Create Rooms Table (Admin System)
-- ============================================

CREATE TABLE IF NOT EXISTS public.rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_number VARCHAR(50) NOT NULL,
  room_type VARCHAR(50) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'maintenance')),
  price DECIMAL(10, 2),
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- STEP 6: Create Reservations Calendar (Guest System)
-- ============================================

CREATE TABLE IF NOT EXISTS public.reservations_calendar (
  id SERIAL PRIMARY KEY,
  package_id INTEGER NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  reserved_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(package_id, date)
);

-- ============================================
-- STEP 7: Create Admin Settings Table
-- ============================================

CREATE TABLE IF NOT EXISTS public.admin_settings (
  id SERIAL PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value JSONB,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- STEP 8: Create Audit Logs Table (Admin System)
-- ============================================

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  user_role VARCHAR(50),
  action VARCHAR(255) NOT NULL,
  details TEXT,
  table_name VARCHAR(100),
  new_values JSONB,
  ip_address VARCHAR(45),
  user_agent TEXT,
  record_id UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- STEP 9: Create Email Logs Table (Admin System)
-- ============================================

CREATE TABLE IF NOT EXISTS public.email_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  status VARCHAR(50) NOT NULL,
  error_message TEXT,
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- STEP 10: Create Password Reset OTPs Table
-- ============================================

CREATE TABLE IF NOT EXISTS public.password_reset_otps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL,
  otp VARCHAR(6) NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- STEP 11: Create Indexes for Performance
-- ============================================

-- Users indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);
CREATE INDEX IF NOT EXISTS idx_users_id ON public.users(id);

-- Bookings indexes
CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON public.bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_created_by ON public.bookings(created_by);
CREATE INDEX IF NOT EXISTS idx_bookings_package_id ON public.bookings(package_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_dates ON public.bookings(check_in, check_out);
CREATE INDEX IF NOT EXISTS idx_bookings_check_in ON public.bookings(check_in);
CREATE INDEX IF NOT EXISTS idx_bookings_check_out ON public.bookings(check_out);

-- Booking items indexes
CREATE INDEX IF NOT EXISTS idx_booking_items_booking ON public.booking_items(booking_id);
CREATE INDEX IF NOT EXISTS idx_booking_items_type_id ON public.booking_items(item_type, item_id);
CREATE INDEX IF NOT EXISTS idx_booking_items_usage_date ON public.booking_items(usage_date);

-- Packages indexes
CREATE INDEX IF NOT EXISTS idx_packages_category ON public.packages(category);

-- Reservations calendar indexes
CREATE INDEX IF NOT EXISTS idx_reservations_package_date ON public.reservations_calendar(package_id, date);

-- Audit logs indexes
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- Email logs indexes
CREATE INDEX IF NOT EXISTS idx_email_logs_status ON public.email_logs(status);

-- OTP indexes
CREATE INDEX IF NOT EXISTS idx_otps_email ON public.password_reset_otps(email);
CREATE INDEX IF NOT EXISTS idx_otps_expires ON public.password_reset_otps(expires_at);

-- ============================================
-- STEP 12: Disable Row Level Security (RLS)
-- We'll use service role key for backend access
-- ============================================

ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations_calendar DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_settings DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_logs DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.password_reset_otps DISABLE ROW LEVEL SECURITY;

-- ============================================
-- STEP 13: Insert Sample Packages (Guest System)
-- ============================================

INSERT INTO public.packages (title, category, price, capacity, description, image_url) VALUES
('Standard Room', 'rooms', '₱1,500/night', 4, 'Comfortable rooms with air conditioning, family-sized bed and private bathroom. All 4 rooms are identically designed with modern amenities and stunning garden views.', 'images/kina1.jpg'),
('Ocean View Room', 'rooms', '₱1,500/night', 4, 'Room with balcony overlooking the ocean, perfect for sunset views.', 'images/kina2.jpg'),
('Deluxe Suite', 'rooms', '₱1,500/night', 6, 'Spacious suite with separate living area, mini-fridge, and premium amenities.', 'images/kina3.jpg'),
('Premium King', 'rooms', '₱1,500/night', 7, 'Executive comfort with elegant design and premium furnishings.', 'images/resort1.JPG'),
('Standard Cottage', 'cottages', '₱400', 8, 'Private cottage with basic amenities.', 'images/cottage_1.JPG'),
('Open Cottage', 'cottages', '₱300', 8, 'Cozy cottage surrounded by tropical gardens, perfect for peaceful relaxation.', 'images/cottage_2.JPG'),
('Family Cottage', 'cottages', '₱500', 8, 'A spacious, open-air cottage with tables and chairs, ideal for daytime relaxation, dining, and gatherings.', 'images/kina1.jpg'),
('Grand Function Hall', 'function-halls', '₱10,000+', 100, 'Spacious hall perfect for weddings, conferences, and large events. Includes tables, chairs, sound system, and air conditioning.', 'images/Function Hall.JPG'),
('Intimate Function Hall', 'function-halls', '₱10,000+', 100, 'Cozy hall ideal for birthday parties, meetings, and gatherings. Perfect for smaller celebrations with modern amenities.', 'images/Function Hall.JPG')
ON CONFLICT DO NOTHING;

-- ============================================
-- STEP 14: Create Test Admin/Staff Users
-- Password for both: password123
-- ============================================

-- Admin User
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
    full_name = EXCLUDED.full_name;

-- Staff User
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
    full_name = EXCLUDED.full_name;

-- ============================================
-- STEP 15: Create Helper Functions
-- ============================================

-- Function to increment user bookings count (for customers)
CREATE OR REPLACE FUNCTION public.increment_user_bookings(user_uuid UUID)
RETURNS void AS $$
BEGIN
  UPDATE public.users
  SET total_bookings = COALESCE(total_bookings, 0) + 1,
      updated_at = NOW()
  WHERE id = user_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- STEP 16: Verify Setup
-- ============================================

-- Check tables created
SELECT 
    'Tables created' as step,
    COUNT(*) as count
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
  'users', 'bookings', 'booking_items', 'packages', 
  'reservations_calendar', 'rooms', 'admin_settings', 
  'audit_logs', 'email_logs', 'password_reset_otps'
);

-- Check test users created
SELECT 
    'Test users created' as step,
    COUNT(*) as count,
    STRING_AGG(role, ', ') as roles
FROM public.users 
WHERE email IN ('admin@kinaresort.com', 'staff@kinaresort.com');

-- Check packages inserted
SELECT 
    'Packages inserted' as step,
    COUNT(*) as count,
    STRING_AGG(category, ', ') as categories
FROM public.packages;

-- ============================================
-- ✅ COMPLETE! Database schema is ready.
-- ============================================
-- 
-- This unified schema supports:
-- ✅ Guest booking system (packages, booking_items)
-- ✅ Admin/staff management (users with passwords, rooms, audit logs)
-- ✅ Both customer and admin bookings in same table
-- ✅ Supabase Auth integration for customers
-- ✅ Manual bookings by admin/staff
--
-- Test Credentials:
-- Admin: admin@kinaresort.com / password123
-- Staff: staff@kinaresort.com / password123
--
-- Next Steps:
-- 1. Customers can register via Supabase Auth (creates user in auth.users)
-- 2. Backend will create corresponding record in public.users (with role='customer')
-- 3. Admin/staff login uses password field in public.users
-- ============================================

