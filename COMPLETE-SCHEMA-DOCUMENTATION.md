# Complete Database Schema Documentation

## Overview

This document contains the complete schema for all tables in the `public` schema of the Kina Resort database.

**Schema**: `public`  
**Total Tables**: 10  
**Last Updated**: After running `UNIFIED-DATABASE-SCHEMA.sql`

---

## Table of Contents

1. [users](#1-users-table)
2. [bookings](#2-bookings-table)
3. [packages](#3-packages-table)
4. [booking_items](#4-booking_items-table)
5. [rooms](#5-rooms-table)
6. [reservations_calendar](#6-reservations_calendar-table)
7. [admin_settings](#7-admin_settings-table)
8. [audit_logs](#8-audit_logs-table)
9. [email_logs](#9-email_logs-table)
10. [password_reset_otps](#10-password_reset_otps-table)

---

## 1. users Table

**Purpose**: Unified user table supporting both customers (Supabase Auth) and admin/staff (password-based)

### Columns

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | UUID | NO | - | Primary key. For customers: matches `auth.users(id)`. For admin/staff: generated UUID |
| `email` | TEXT | NO | - | Unique email address |
| `first_name` | TEXT | YES | NULL | Customer's first name (customers only) |
| `last_name` | TEXT | YES | NULL | Customer's last name (customers only) |
| `member_since` | TIMESTAMP WITH TIME ZONE | YES | NOW() | When customer joined (customers only) |
| `loyalty_points` | INTEGER | YES | 0 | Customer loyalty points (customers only) |
| `total_bookings` | INTEGER | YES | 0 | Total bookings count (customers only) |
| `password` | VARCHAR(255) | YES | NULL | bcrypt hashed password (admin/staff only) |
| `full_name` | VARCHAR(255) | YES | NULL | Full name (admin/staff use this, customers use first_name + last_name) |
| `role` | VARCHAR(50) | YES | NULL | User role: 'customer', 'admin', or 'staff' |
| `is_active` | BOOLEAN | YES | true | Account active status |
| `last_login` | TIMESTAMP WITH TIME ZONE | YES | NULL | Last login timestamp |
| `created_at` | TIMESTAMP WITH TIME ZONE | YES | NOW() | Record creation timestamp |
| `updated_at` | TIMESTAMP WITH TIME ZONE | YES | NOW() | Record last update timestamp |

### Constraints

- **Primary Key**: `id`
- **Unique**: `email`
- **Check**: `role IN ('customer', 'admin', 'staff')`

### Indexes

- `idx_users_email` on `email`
- `idx_users_role` on `role`
- `idx_users_id` on `id`

### Usage Notes

- **Customers**: Created when registering via Supabase Auth. Has `id` matching `auth.users(id)`, no `password`, `role='customer'` or NULL
- **Admin/Staff**: Has generated UUID `id`, bcrypt `password`, `role='admin'` or `'staff'`

---

## 2. bookings Table

**Purpose**: Unified bookings table supporting both guest bookings (with packages) and admin manual bookings

### Columns

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | UUID | NO | gen_random_uuid() | Primary key |
| `user_id` | UUID | YES | NULL | Customer who booked (references `users.id` for customer bookings) |
| `created_by` | UUID | YES | NULL | Admin/staff who created booking (references `users.id` for manual bookings) |
| `package_id` | INTEGER | YES | NULL | Package reference for guest bookings (references `packages.id`) |
| `guest_name` | VARCHAR(255) | YES | NULL | Guest name (for both guest and admin bookings) |
| `guest_email` | VARCHAR(255) | YES | NULL | Guest email |
| `guest_phone` | VARCHAR(50) | YES | NULL | Guest phone number |
| `check_in` | DATE | NO | - | Check-in date |
| `check_out` | DATE | NO | - | Check-out date |
| `booking_time` | VARCHAR(50) | YES | NULL | Booking time preference |
| `visit_time` | VARCHAR(20) | YES | NULL | Visit time: 'morning' or 'night' |
| `guests` | INTEGER | YES | 1 | Total guests (guest system) |
| `guest_count` | INTEGER | YES | 1 | Total guests (admin system) |
| `adults` | INTEGER | YES | 0 | Number of adults |
| `kids` | INTEGER | YES | 0 | Number of kids |
| `children` | INTEGER | YES | 0 | Number of children |
| `room_type` | VARCHAR(50) | YES | NULL | Room type (admin system) |
| `cottage` | VARCHAR(50) | YES | NULL | Cottage type: 'tropahan', 'barkads', or 'family' |
| `extra_guest_charge` | DECIMAL(10, 2) | YES | 0 | Extra guest charges |
| `entrance_fee` | DECIMAL(10, 2) | YES | 0 | Entrance fee |
| `cottage_fee` | DECIMAL(10, 2) | YES | 0 | Cottage fee |
| `status` | TEXT | NO | 'pending' | Booking status: 'pending', 'confirmed', 'cancelled', 'completed' |
| `created_at` | TIMESTAMP WITH TIME ZONE | YES | NOW() | Record creation timestamp |
| `updated_at` | TIMESTAMP WITH TIME ZONE | YES | NOW() | Record last update timestamp |

### Constraints

- **Primary Key**: `id`
- **Foreign Keys**: 
  - `user_id` → `users.id`
  - `created_by` → `users.id`
  - `package_id` → `packages.id`
- **Check**: `status IN ('pending', 'confirmed', 'cancelled', 'completed')`
- **Check**: `visit_time IN ('morning', 'night')`
- **Check**: `cottage IN ('tropahan', 'barkads', 'family')`

### Indexes

- `idx_bookings_user_id` on `user_id`
- `idx_bookings_created_by` on `created_by`
- `idx_bookings_package_id` on `package_id`
- `idx_bookings_status` on `status`
- `idx_bookings_dates` on (`check_in`, `check_out`)
- `idx_bookings_check_in` on `check_in`
- `idx_bookings_check_out` on `check_out`

---

## 3. packages Table

**Purpose**: Guest system packages (rooms, cottages, function halls)

### Columns

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | SERIAL | NO | auto-increment | Primary key |
| `title` | TEXT | NO | - | Package title |
| `category` | TEXT | NO | - | Category: 'rooms', 'cottages', or 'function-halls' |
| `price` | TEXT | NO | - | Price description (e.g., '₱1,500/night') |
| `capacity` | INTEGER | YES | 10 | Maximum capacity |
| `description` | TEXT | YES | NULL | Package description |
| `image_url` | TEXT | YES | NULL | Image URL |
| `created_at` | TIMESTAMP WITH TIME ZONE | YES | NOW() | Record creation timestamp |
| `updated_at` | TIMESTAMP WITH TIME ZONE | YES | NOW() | Record last update timestamp |

### Constraints

- **Primary Key**: `id`
- **Check**: `category IN ('rooms', 'cottages', 'function-halls')`

### Indexes

- `idx_packages_category` on `category`

### Pre-loaded Data

9 packages are inserted by default:
- 4 rooms (Standard Room, Ocean View Room, Deluxe Suite, Premium King)
- 3 cottages (Standard Cottage, Open Cottage, Family Cottage)
- 2 function halls (Grand Function Hall, Intimate Function Hall)

---

## 4. booking_items Table

**Purpose**: Individual items (rooms, cottages, function halls) booked in a reservation

### Columns

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | SERIAL | NO | auto-increment | Primary key |
| `booking_id` | UUID | NO | - | References `bookings.id` |
| `item_type` | TEXT | NO | - | Type: 'room', 'cottage', or 'function-hall' |
| `item_id` | TEXT | NO | - | Specific item identifier (e.g., 'Room 01', 'Family Cottage') |
| `guest_name` | TEXT | YES | NULL | Primary guest name for this item |
| `adults` | INTEGER | YES | 0 | Number of adults for this item |
| `children` | INTEGER | YES | 0 | Number of children for this item |
| `price_per_unit` | DECIMAL(10, 2) | YES | NULL | Price per unit |
| `usage_date` | DATE | YES | NULL | Specific date this item is used |
| `created_at` | TIMESTAMP WITH TIME ZONE | YES | NOW() | Record creation timestamp |

### Constraints

- **Primary Key**: `id`
- **Foreign Key**: `booking_id` → `bookings.id` ON DELETE CASCADE
- **Check**: `item_type IN ('room', 'cottage', 'function-hall')`

### Indexes

- `idx_booking_items_booking` on `booking_id`
- `idx_booking_items_type_id` on (`item_type`, `item_id`)
- `idx_booking_items_usage_date` on `usage_date`

---

## 5. rooms Table

**Purpose**: Admin room management system

### Columns

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | UUID | NO | gen_random_uuid() | Primary key |
| `room_number` | VARCHAR(50) | NO | - | Room number |
| `room_type` | VARCHAR(50) | NO | - | Room type |
| `status` | VARCHAR(50) | NO | 'available' | Status: 'available', 'occupied', or 'maintenance' |
| `price` | DECIMAL(10, 2) | YES | NULL | Room price |
| `description` | TEXT | YES | NULL | Room description |
| `is_active` | BOOLEAN | YES | true | Active status |
| `created_at` | TIMESTAMP WITH TIME ZONE | YES | NOW() | Record creation timestamp |
| `updated_at` | TIMESTAMP WITH TIME ZONE | YES | NOW() | Record last update timestamp |

### Constraints

- **Primary Key**: `id`
- **Check**: `status IN ('available', 'occupied', 'maintenance')`

---

## 6. reservations_calendar Table

**Purpose**: Availability calendar tracking for packages

### Columns

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | SERIAL | NO | auto-increment | Primary key |
| `package_id` | INTEGER | NO | - | References `packages.id` |
| `date` | DATE | NO | - | Date |
| `reserved_count` | INTEGER | YES | 0 | Number of reservations for this date |
| `created_at` | TIMESTAMP WITH TIME ZONE | YES | NOW() | Record creation timestamp |

### Constraints

- **Primary Key**: `id`
- **Foreign Key**: `package_id` → `packages.id` ON DELETE CASCADE
- **Unique**: (`package_id`, `date`)

### Indexes

- `idx_reservations_package_date` on (`package_id`, `date`)

---

## 7. admin_settings Table

**Purpose**: Admin configuration storage

### Columns

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | SERIAL | NO | auto-increment | Primary key |
| `key` | TEXT | NO | - | Setting key (unique) |
| `value` | JSONB | YES | NULL | Setting value (JSON) |
| `updated_at` | TIMESTAMP WITH TIME ZONE | YES | NOW() | Last update timestamp |

### Constraints

- **Primary Key**: `id`
- **Unique**: `key`

---

## 8. audit_logs Table

**Purpose**: Admin/staff action logging

### Columns

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | UUID | NO | gen_random_uuid() | Primary key |
| `user_id` | UUID | YES | NULL | References `users.id` |
| `user_role` | VARCHAR(50) | YES | NULL | User role at time of action |
| `action` | VARCHAR(255) | NO | - | Action performed |
| `details` | TEXT | YES | NULL | Action details |
| `table_name` | VARCHAR(100) | YES | NULL | Table affected |
| `new_values` | JSONB | YES | NULL | New values (JSON) |
| `ip_address` | VARCHAR(45) | YES | NULL | IP address |
| `user_agent` | TEXT | YES | NULL | User agent |
| `record_id` | UUID | YES | NULL | Record ID affected |
| `created_at` | TIMESTAMP WITH TIME ZONE | YES | NOW() | Record creation timestamp |

### Constraints

- **Primary Key**: `id`
- **Foreign Key**: `user_id` → `users.id`

### Indexes

- `idx_audit_logs_user_id` on `user_id`
- `idx_audit_logs_created_at` on `created_at` DESC

---

## 9. email_logs Table

**Purpose**: Email sending logs

### Columns

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | UUID | NO | gen_random_uuid() | Primary key |
| `recipient` | VARCHAR(255) | NO | - | Recipient email |
| `subject` | VARCHAR(255) | NO | - | Email subject |
| `status` | VARCHAR(50) | NO | - | Status: 'sent' or 'failed' |
| `error_message` | TEXT | YES | NULL | Error message if failed |
| `sent_at` | TIMESTAMP WITH TIME ZONE | YES | NOW() | Send timestamp |

### Indexes

- `idx_email_logs_status` on `status`

---

## 10. password_reset_otps Table

**Purpose**: Password reset OTP storage

### Columns

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | UUID | NO | gen_random_uuid() | Primary key |
| `email` | VARCHAR(255) | NO | - | User email |
| `otp` | VARCHAR(6) | NO | - | 6-digit OTP |
| `expires_at` | TIMESTAMP WITH TIME ZONE | NO | - | OTP expiration time |
| `used` | BOOLEAN | YES | false | Whether OTP has been used |
| `created_at` | TIMESTAMP WITH TIME ZONE | YES | NOW() | Record creation timestamp |

### Indexes

- `idx_otps_email` on `email`
- `idx_otps_expires` on `expires_at`

---

## Relationships Diagram

```
users
├── bookings (user_id)
├── bookings (created_by)
├── audit_logs (user_id)
└── password_reset_otps (email)

packages
├── bookings (package_id)
├── booking_items (via bookings)
└── reservations_calendar (package_id)

bookings
├── booking_items (booking_id)
└── (references users, packages)

rooms (standalone)
```

---

## Row Level Security (RLS)

**Status**: RLS is **DISABLED** for all tables

All tables use service role key access from backend, so RLS is not needed.

---

## Helper Functions

### `increment_user_bookings(user_uuid UUID)`

Increments the `total_bookings` counter for a user.

**Usage**: Called when a customer completes a booking.

---

## Data Flow

### Customer Booking Flow:
1. Customer registers → Creates `auth.users` entry → Backend creates `public.users` entry
2. Customer selects package → Creates `bookings` entry (with `user_id`, `package_id`)
3. System creates `booking_items` for each selected item
4. Updates `reservations_calendar` for availability

### Admin Booking Flow:
1. Admin/staff logs in → Validates `public.users` (password check)
2. Admin creates booking → Creates `bookings` entry (with `created_by`, `guest_name`, etc.)
3. Can optionally create `booking_items` if needed

---

**Last Updated**: Generated from `UNIFIED-DATABASE-SCHEMA.sql`

