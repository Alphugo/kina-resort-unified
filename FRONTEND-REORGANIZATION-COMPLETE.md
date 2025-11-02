# Frontend Reorganization - Step 4 Complete

## Status: ✅ Structure Ready, Path Fixes Needed

---

## Current Structure

### ✅ Public Folder (Guest App)
```
public/
├── index.html ✅
├── assets/
│   ├── css/
│   │   └── styles.css ✅
│   └── js/
│       ├── app.js ✅
│       ├── components/ ✅
│       ├── pages/ ✅
│       ├── utils/ ✅
│       └── ... ✅
├── images/ ✅
└── manifest.webmanifest ✅
```

**Asset Paths**: ✅ Correct
- CSS: `assets/css/styles.css`
- JS: `assets/js/app.js`
- Images: `images/logo.png`

### ✅ Admin Folder (Dashboard App)
```
admin/
├── login.html ✅
├── admin-dashboard.html ✅
├── staff-dashboard.html ✅
├── index.html ✅
├── css/
│   ├── auth.css ✅
│   └── dashboard.css ✅
├── js/
│   ├── auth.js ✅
│   ├── admin-dashboard.js ✅
│   └── staff-dashboard.js ✅
└── assets/
    └── logo.png ✅
```

**Asset Paths**: ⚠️ Needs Fixing
- Current: `/css/auth.css` (wrong - expects root level)
- Should be: `/admin/css/auth.css` OR relative paths
- Current: `/js/auth.js` (wrong)
- Should be: `/admin/js/auth.js` OR relative paths
- Current: `/assets/logo.png` (wrong)
- Should be: `/admin/assets/logo.png` OR relative paths

---

## Issues Found

### 1. Admin HTML Files Use Root Paths

**Files Affected**:
- `admin/login.html`
- `admin/admin-dashboard.html`
- `admin/staff-dashboard.html`
- `admin/index.html`

**Problem**:
- Using `/css/`, `/js/`, `/assets/` (expects files at root)
- But server serves admin at `/admin/`
- Files should use `/admin/css/`, `/admin/js/`, `/admin/assets/`

### 2. Server Static Configuration

**Current**:
```javascript
app.use(express.static(path.join(__dirname, '..', 'public'))); // /
app.use('/admin', express.static(path.join(__dirname, '..', 'admin'))); // /admin
```

**How It Works**:
- Request: `/admin/login.html` → Serves `admin/login.html` ✅
- Request: `/admin/css/auth.css` → Serves `admin/css/auth.css` ✅
- Request: `/css/auth.css` → Looks in `public/css/auth.css` ❌ (doesn't exist)

**Solution**: Update admin HTML files to use `/admin/` prefix

---

## Fix Required

Update all admin HTML files to use correct paths:

### Before:
```html
<link rel="stylesheet" href="/css/auth.css">
<script src="/js/auth.js"></script>
<img src="/assets/logo.png">
```

### After:
```html
<link rel="stylesheet" href="/admin/css/auth.css">
<script src="/admin/js/auth.js"></script>
<img src="/admin/assets/logo.png">
```

OR use relative paths:
```html
<link rel="stylesheet" href="css/auth.css">
<script src="js/auth.js"></script>
<img src="assets/logo.png">
```

---

## Action Plan

### Step 1: Fix Admin HTML Asset Paths

Update these files:
1. `admin/login.html`
2. `admin/admin-dashboard.html`
3. `admin/staff-dashboard.html`
4. `admin/index.html`
5. `admin/js/admin-dashboard.js` (if has hardcoded paths)

### Step 2: Verify Asset Accessibility

Test these URLs work:
- `http://localhost:3000/admin/css/auth.css`
- `http://localhost:3000/admin/js/auth.js`
- `http://localhost:3000/admin/assets/logo.png`

### Step 3: Clean Up Duplicate Folders

Remove or archive:
- `Kina_Resort_Guest-main/` (old guest folder)
- `kina-dashboard-main/` (old dashboard folder)
- `admin/Kina_Dashboard/` (duplicate old dashboard)

---

## Files to Update

### Priority 1: Admin HTML Files
- [ ] `admin/login.html` - Fix CSS, JS, image paths
- [ ] `admin/admin-dashboard.html` - Fix CSS, JS, image paths
- [ ] `admin/staff-dashboard.html` - Fix CSS, JS, image paths
- [ ] `admin/index.html` - Fix image paths

### Priority 2: Admin JavaScript Files
- [ ] `admin/js/admin-dashboard.js` - Check for hardcoded asset paths
- [ ] `admin/js/staff-dashboard.js` - Check for hardcoded asset paths

### Priority 3: Consolidate Images
- [ ] Move shared images to common location
- [ ] Update references

---

**Status**: Structure correct, paths need updating
**Next**: Fix admin HTML asset paths

