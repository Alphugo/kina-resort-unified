# Database Connection & Schema Refactoring Plan

## Executive Summary

This document outlines the investigation of old database connection patterns and provides a comprehensive plan to refactor both admin and guest systems to use the unified schema.

---

## Part 1: Investigation - Old Database Connection Patterns

### 1.1 Admin/Dashboard System (Before Unification)

**Location**: `kina-dashboard-main/server.js`

**Connection Pattern**:
```javascript
// Direct Supabase client creation
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(supabaseUrl, supabaseKey); // Uses SUPABASE_KEY (anon key)

// Direct table queries throughout code
await supabase.from('users').select('*').eq('email', email);
await supabase.from('bookings').select('*');
await supabase.from('audit_logs').insert(...);
```

**Characteristics**:
- ❌ Uses CommonJS (`require`)
- ❌ No abstraction layer - direct Supabase client
- ❌ Uses `SUPABASE_KEY` (anon key) - limited permissions
- ❌ No mock database support
- ❌ No error handling for missing env vars
- ✅ Simple, direct queries

**Table Usage**:
- `users`: Direct queries with `email`, `password`, `role`
- `bookings`: Direct queries with `guest_name`, `guest_email`, `room_type`, `created_by`
- `audit_logs`: Direct inserts
- `email_logs`: Direct inserts

### 1.2 Guest System (Before Unification)

**Location**: `Kina_Resort_Guest-main/server/db/databaseClient.js`

**Connection Pattern**:
```javascript
// Factory pattern with abstraction
import { getSupabaseService, getSupabaseAnonService } from './supabaseClient.js';

function createDatabaseClient() {
  if (useMock) return mockClient;
  return supabaseWrapper; // Uses getSupabaseService() - service role key
}

export const db = createDatabaseClient();
```

**Characteristics**:
- ✅ Uses ES Modules (`import/export`)
- ✅ Abstraction layer via `databaseClient.js`
- ✅ Uses service role key for admin operations
- ✅ Mock database support
- ✅ Environment variable validation
- ✅ Lazy initialization

**Table Usage**:
- `users`: Via Supabase Auth (auth.users) + `public.users` profile
- `bookings`: Queries with `user_id`, `package_id`, uses `booking_items`
- `packages`: Direct queries
- `booking_items`: Detailed booking breakdown

### 1.3 Current Unified System

**Location**: `server/db/databaseClient.js`

**Connection Pattern**:
```javascript
// Unified factory with lazy initialization
import { supabaseWrapper, getSupabaseService, getSupabaseAnonService } from './supabaseClient.js';

const useMock = process.env.USE_MOCK_DB === 'true' || 
                !process.env.SUPABASE_URL || 
                !process.env.SUPABASE_SERVICE_ROLE_KEY;

export const db = new Proxy({}, {
  get(target, prop) {
    if (!dbInstance) {
      dbInstance = createDatabaseClient();
    }
    if (prop === 'from') {
      return (table) => dbInstance.from(table);
    }
    return dbInstance[prop];
  }
});
```

**Characteristics**:
- ✅ ES Modules
- ✅ Unified abstraction layer
- ✅ Uses service role key (`SUPABASE_SERVICE_ROLE_KEY`)
- ✅ Mock database fallback
- ✅ Lazy initialization (Proxy pattern)
- ✅ All routes use `db` wrapper

---

## Part 2: Schema Differences Analysis

### 2.1 Users Table

| Aspect | Old Admin Schema | Old Guest Schema | Unified Schema |
|--------|------------------|------------------|----------------|
| **id** | UUID (standalone) | UUID (refs auth.users) | UUID (both) |
| **password** | ✅ VARCHAR(255) | ❌ None (Supabase Auth) | ✅ VARCHAR(255) (nullable) |
| **role** | ✅ 'admin', 'staff' | ❌ None | ✅ 'customer', 'admin', 'staff' |
| **full_name** | ✅ VARCHAR(255) | ❌ None | ✅ VARCHAR(255) (nullable) |
| **first_name** | ❌ None | ✅ TEXT | ✅ TEXT (nullable) |
| **last_name** | ❌ None | ✅ TEXT | ✅ TEXT (nullable) |
| **loyalty_points** | ❌ None | ✅ INTEGER | ✅ INTEGER |

**Migration Impact**: ✅ Unified schema supports both - no breaking changes

### 2.2 Bookings Table

| Aspect | Old Admin Schema | Old Guest Schema | Unified Schema |
|--------|------------------|------------------|----------------|
| **id** | UUID | SERIAL (INTEGER) | UUID |
| **user_id** | ❌ None | ✅ UUID | ✅ UUID (nullable) |
| **created_by** | ✅ UUID | ❌ None | ✅ UUID (nullable) |
| **package_id** | ❌ None | ✅ INTEGER | ✅ INTEGER (nullable) |
| **guest_name** | ✅ VARCHAR(255) | ❌ None | ✅ VARCHAR(255) (nullable) |
| **guest_email** | ✅ VARCHAR(255) | ❌ None | ✅ VARCHAR(255) (nullable) |
| **check_in/out** | ✅ DATE | ✅ DATE | ✅ DATE |
| **status** | ✅ VARCHAR(50) | ✅ TEXT | ✅ TEXT |
| **room_type** | ✅ VARCHAR(50) | ❌ None | ✅ VARCHAR(50) (nullable) |
| **guests** | ❌ None | ✅ INTEGER | ✅ INTEGER (nullable) |
| **guest_count** | ✅ INTEGER | ❌ None | ✅ INTEGER (nullable) |

**Migration Impact**: ⚠️ Some code needs updates:
- Guest bookings: Use `user_id` + `package_id`
- Admin bookings: Use `created_by` + `guest_name`, `guest_email`
- Both can coexist in same table

---

## Part 3: Refactoring Plan

### Phase 1: Database Connection Unification ✅ (COMPLETED)

**Status**: ✅ Already done

**Changes Made**:
1. ✅ All routes now use `db` from `server/db/databaseClient.js`
2. ✅ Removed direct Supabase client creation in routes
3. ✅ Unified connection uses service role key
4. ✅ Lazy initialization implemented

**Files Updated**:
- `server/routes/auth.js` ✅
- `server/utils/audit.js` ✅
- `server/utils/email.js` ✅
- `server/server.js` ✅

### Phase 2: Schema Migration (NEXT)

**Goal**: Ensure all queries work with unified schema

#### 2.1 Users Table Queries

**Current State**:
- Admin login: Queries `users` with `email`, `password`, `role` ✅ Works
- Customer registration: Creates `auth.users` + `public.users` ✅ Works
- Customer login: Uses `dbAuth.signInWithPassword()` ✅ Works

**Action Items**:
- ✅ No changes needed - unified schema supports both patterns

#### 2.2 Bookings Table Queries

**Current State**:
- Guest bookings: Uses `user_id` + `package_id` + `booking_items` ✅ Works
- Admin bookings: Uses `created_by` + `guest_name` ✅ Works

**Refactoring Required**:

**File**: `server/routes/bookings.js`

**Issues**:
1. Guest booking queries may not handle admin booking fields
2. Admin booking queries may not handle guest booking fields
3. Need to ensure backward compatibility

**Changes Needed**:

1. **Guest Booking Creation** (Line ~1148):
   ```javascript
   // CURRENT: Only sets user_id, package_id, guests
   // NEEDED: Also set guest_name, guest_email if provided
   const { data: booking, error } = await db
     .from('bookings')
     .insert({
       user_id: userId,
       package_id: packageId,
       check_in,
       check_out,
       guests,
       status: 'pending',
       // ADD:
       guest_name: req.body.guestName || user.first_name + ' ' + user.last_name,
       guest_email: req.body.guestEmail || user.email
     });
   ```

2. **Admin Booking Creation** (if separate route):
   ```javascript
   // CURRENT: May use old schema fields only
   // NEEDED: Ensure all unified schema fields supported
   const { data: booking, error } = await db
     .from('bookings')
     .insert({
       created_by: req.session.user.id,
       guest_name,
       guest_email,
       guest_phone,
       room_type,
       check_in,
       check_out,
       guest_count: adults + kids,
       adults,
       kids,
       status: 'pending'
     });
   ```

3. **Booking Queries** - Need to handle both types:
   ```javascript
   // Query should return both guest and admin bookings
   const { data: bookings, error } = await db
     .from('bookings')
     .select(`
       *,
       users:user_id (email, first_name, last_name),
       creator:created_by (email, full_name)
     `)
     .order('created_at', { ascending: false });
   ```

#### 2.3 Dashboard Stats Queries

**File**: `server/server.js` (Line ~212)

**Current**:
```javascript
const { data: bookings, error } = await supabase.from('bookings').select('*');
```

**Issue**: Direct `supabase` reference (should use `db`)

**Fix**:
```javascript
const { data: bookings, error } = await db.from('bookings').select('*');
```

**Impact**: ✅ Low - just needs to use `db` wrapper

---

## Part 4: Code Refactoring Checklist

### 4.1 Connection Pattern Updates

- [x] ✅ All routes use `db` from `databaseClient.js`
- [x] ✅ Removed direct `createClient()` calls in routes
- [ ] ⚠️  Check `server/server.js` dashboard routes (may still use direct `supabase`)
- [ ] ⚠️  Verify no leftover direct Supabase clients

### 4.2 Schema Field Updates

- [ ] Update guest booking creation to include `guest_name`, `guest_email`
- [ ] Update admin booking creation to support `package_id` (optional)
- [ ] Update booking queries to handle both `user_id` and `created_by`
- [ ] Update booking status filters to handle unified status values
- [ ] Verify `booking_items` queries work with unified `bookings` table

### 4.3 Query Pattern Updates

- [ ] Replace all `supabase.from()` with `db.from()` in dashboard routes
- [ ] Ensure booking joins work with unified schema
- [ ] Update aggregate queries (counts, stats) to handle both booking types
- [ ] Update availability checks to consider both guest and admin bookings

### 4.4 Data Migration (If Needed)

- [ ] Run `MERGED-UNIFIED-SCHEMA.sql` if not already done
- [ ] Verify existing admin bookings have required fields
- [ ] Verify existing guest bookings have required fields
- [ ] Create migration script if data transformation needed

---

## Part 5: Specific File Refactoring

### 5.1 `server/server.js` - Dashboard Routes

**Lines to Update**:
- Line ~214: `await supabase.from('bookings')` → `await db.from('bookings')`
- Line ~246: `await supabase.from('bookings')` → `await db.from('bookings')`
- Line ~253: `await supabase.from('bookings')` → `await db.from('bookings')`

**Change Pattern**:
```javascript
// BEFORE
const { data: bookings, error } = await supabase.from('bookings').select('*');

// AFTER
const { data: bookings, error } = await db.from('bookings').select('*');
```

### 5.2 `server/routes/bookings.js` - Unified Booking Handling

**Updates Needed**:

1. **Booking Creation** - Support both patterns:
   ```javascript
   const bookingData = {
     check_in,
     check_out,
     status: 'pending',
     // Guest booking fields
     ...(user_id && { user_id, package_id, guests }),
     // Admin booking fields
     ...(created_by && { 
       created_by, 
       guest_name, 
       guest_email, 
       guest_phone,
       room_type,
       guest_count: adults + kids,
       adults,
       kids
     }),
     // Common fields
     guest_name: guest_name || (user?.first_name + ' ' + user?.last_name),
     guest_email: guest_email || user?.email
   };
   ```

2. **Booking Queries** - Return both types:
   ```javascript
   // Include both user and creator info
   const { data, error } = await db
     .from('bookings')
     .select(`
       *,
       customer:user_id (email, first_name, last_name),
       creator:created_by (email, full_name, role)
     `);
   ```

### 5.3 `server/routes/auth.js` - Already Updated ✅

- ✅ Uses `db` wrapper
- ✅ Handles both admin/staff and customer login

---

## Part 6: Testing Plan

### 6.1 Connection Testing

- [ ] Verify `db` wrapper initializes correctly
- [ ] Test mock database fallback
- [ ] Test service role key access
- [ ] Verify all routes can access database

### 6.2 Query Testing

- [ ] Test guest booking creation (with `user_id`, `package_id`)
- [ ] Test admin booking creation (with `created_by`, `guest_name`)
- [ ] Test booking queries return both types
- [ ] Test booking updates work for both types
- [ ] Test availability checks consider both booking types

### 6.3 Integration Testing

- [ ] Test guest can view their bookings
- [ ] Test admin can view all bookings
- [ ] Test admin can create manual bookings
- [ ] Test dashboard stats include both booking types

---

## Part 7: Migration Strategy

### Option A: Gradual Migration (Recommended)

1. **Step 1**: Update connection patterns (✅ Done)
2. **Step 2**: Update booking creation to support unified fields
3. **Step 3**: Update booking queries to handle both types
4. **Step 4**: Update dashboard stats
5. **Step 5**: Test thoroughly
6. **Step 6**: Deploy

### Option B: Big Bang Migration

1. Update all files at once
2. Test in staging
3. Deploy

**Risk**: Higher - more complex to debug

---

## Part 8: Rollback Plan

If issues arise:

1. Keep old code in version control
2. Can temporarily revert to separate schemas if needed
3. Database schema supports both patterns (no data loss)

---

## Part 9: Success Criteria

✅ **Connection Unification**:
- All routes use `db` wrapper
- No direct Supabase clients in routes
- Consistent error handling

✅ **Schema Compatibility**:
- Guest bookings work with unified schema
- Admin bookings work with unified schema
- Both can coexist in same table

✅ **Query Functionality**:
- All booking queries return expected data
- Dashboard stats accurate
- Availability checks work correctly

---

## Next Steps

1. **Immediate**: Update `server/server.js` dashboard routes to use `db`
2. **Short-term**: Update booking creation/update logic
3. **Medium-term**: Update all booking queries
4. **Long-term**: Remove any remaining old patterns

---

**Status**: Investigation complete, refactoring plan ready
**Priority**: Update dashboard routes first (low risk, high impact)

