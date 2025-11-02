-- ============================================
-- ALTER TABLES ONLY - If you want to keep existing data
-- This adds missing columns to existing tables
-- ============================================

-- First, check if columns exist before adding them
-- Run each ALTER TABLE command individually if needed

-- ============================================
-- Fix Users Table
-- ============================================

-- Add missing columns to users table if they don't exist
DO $$ 
BEGIN
  -- Customer fields
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'first_name') THEN
    ALTER TABLE public.users ADD COLUMN first_name TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'last_name') THEN
    ALTER TABLE public.users ADD COLUMN last_name TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'member_since') THEN
    ALTER TABLE public.users ADD COLUMN member_since TIMESTAMP WITH TIME ZONE DEFAULT NOW();
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'loyalty_points') THEN
    ALTER TABLE public.users ADD COLUMN loyalty_points INTEGER DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'total_bookings') THEN
    ALTER TABLE public.users ADD COLUMN total_bookings INTEGER DEFAULT 0;
  END IF;
  
  -- Admin/Staff fields
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'password') THEN
    ALTER TABLE public.users ADD COLUMN password VARCHAR(255);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'full_name') THEN
    ALTER TABLE public.users ADD COLUMN full_name VARCHAR(255);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'role') THEN
    ALTER TABLE public.users ADD COLUMN role VARCHAR(50);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'is_active') THEN
    ALTER TABLE public.users ADD COLUMN is_active BOOLEAN DEFAULT true;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'last_login') THEN
    ALTER TABLE public.users ADD COLUMN last_login TIMESTAMP WITH TIME ZONE;
  END IF;
END $$;

-- ============================================
-- Fix Bookings Table - Add Missing Columns
-- ============================================

DO $$ 
BEGIN
  -- User references
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'user_id') THEN
    ALTER TABLE public.bookings ADD COLUMN user_id UUID;
    -- Add foreign key if users table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables 
               WHERE table_schema = 'public' AND table_name = 'users') THEN
      ALTER TABLE public.bookings 
      ADD CONSTRAINT fk_bookings_user_id 
      FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;
    END IF;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'created_by') THEN
    ALTER TABLE public.bookings ADD COLUMN created_by UUID;
    -- Add foreign key if users table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables 
               WHERE table_schema = 'public' AND table_name = 'users') THEN
      ALTER TABLE public.bookings 
      ADD CONSTRAINT fk_bookings_created_by 
      FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;
    END IF;
  END IF;
  
  -- Package reference
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'package_id') THEN
    ALTER TABLE public.bookings ADD COLUMN package_id INTEGER;
    -- Add foreign key if packages table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables 
               WHERE table_schema = 'public' AND table_name = 'packages') THEN
      ALTER TABLE public.bookings 
      ADD CONSTRAINT fk_bookings_package_id 
      FOREIGN KEY (package_id) REFERENCES public.packages(id) ON DELETE SET NULL;
    END IF;
  END IF;
  
  -- Guest information
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'guest_name') THEN
    ALTER TABLE public.bookings ADD COLUMN guest_name VARCHAR(255);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'guest_email') THEN
    ALTER TABLE public.bookings ADD COLUMN guest_email VARCHAR(255);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'guest_phone') THEN
    ALTER TABLE public.bookings ADD COLUMN guest_phone VARCHAR(50);
  END IF;
  
  -- Booking details
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'check_in') THEN
    ALTER TABLE public.bookings ADD COLUMN check_in DATE;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'check_out') THEN
    ALTER TABLE public.bookings ADD COLUMN check_out DATE;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'booking_time') THEN
    ALTER TABLE public.bookings ADD COLUMN booking_time VARCHAR(50);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'visit_time') THEN
    ALTER TABLE public.bookings ADD COLUMN visit_time VARCHAR(20);
  END IF;
  
  -- Guest counts
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'guests') THEN
    ALTER TABLE public.bookings ADD COLUMN guests INTEGER DEFAULT 1;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'guest_count') THEN
    ALTER TABLE public.bookings ADD COLUMN guest_count INTEGER DEFAULT 1;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'adults') THEN
    ALTER TABLE public.bookings ADD COLUMN adults INTEGER DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'kids') THEN
    ALTER TABLE public.bookings ADD COLUMN kids INTEGER DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'children') THEN
    ALTER TABLE public.bookings ADD COLUMN children INTEGER DEFAULT 0;
  END IF;
  
  -- Item types
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'room_type') THEN
    ALTER TABLE public.bookings ADD COLUMN room_type VARCHAR(50);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'cottage') THEN
    ALTER TABLE public.bookings ADD COLUMN cottage VARCHAR(50);
  END IF;
  
  -- Pricing
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'extra_guest_charge') THEN
    ALTER TABLE public.bookings ADD COLUMN extra_guest_charge DECIMAL(10, 2) DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'entrance_fee') THEN
    ALTER TABLE public.bookings ADD COLUMN entrance_fee DECIMAL(10, 2) DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'cottage_fee') THEN
    ALTER TABLE public.bookings ADD COLUMN cottage_fee DECIMAL(10, 2) DEFAULT 0;
  END IF;
  
  -- Status
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'status') THEN
    ALTER TABLE public.bookings ADD COLUMN status TEXT DEFAULT 'pending';
  END IF;
END $$;

-- ============================================
-- Verify the fixes
-- ============================================

-- Check if bookings table has the required columns
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'bookings'
AND column_name IN ('user_id', 'package_id', 'created_by')
ORDER BY column_name;

SELECT '✅ Columns check complete. If you see user_id, package_id, and created_by above, the fix worked!';

