# CORS and API Connection Fix - Complete Guide

## ✅ What Was Fixed

### 1. **Backend CORS Configuration**
- ✅ Updated server to automatically allow local network IPs (192.168.x.x, 10.x.x.x, etc.)
- ✅ Added support for your specific IP: `http://192.168.100.14:3000`
- ✅ Updated `.env` with CORS_ORIGINS including your IP

### 2. **Frontend API Configuration**
- ✅ Updated `config.js` to detect local network IPs as development mode
- ✅ Frontend now uses Railway URL only when explicitly enabled or when on production domain
- ✅ Supports dynamic API base based on current hostname

## 🔧 Local Hosting Only (Current Setup)

Your frontend at `http://192.168.100.14:3000` will **always** use the local backend at `http://192.168.100.14:3000/api`.

### Quick Start

1. **Make sure your local server is running**:
   ```bash
   npm run dev
   ```

2. **Access frontend**: http://192.168.100.14:3000

3. **The frontend will automatically use**: `http://192.168.100.14:3000/api` (local backend only)

### Local Development Setup

Everything runs locally:
- Frontend: `http://192.168.100.14:3000` (or `http://localhost:3000`)
- Backend API: `http://192.168.100.14:3000/api` (same server)
- Admin Dashboard: `http://192.168.100.14:3000/admin`

## 🚂 Production Deployment (Optional - Not Used)

**IMPORTANT**: You need to configure Railway to allow your local IP!

### Step 1: Set Railway Environment Variables

In your Railway dashboard:
1. Go to your project → Variables tab
2. Add these environment variables:

```env
ALLOWED_ORIGINS=http://192.168.100.14:3000,https://your-production-domain.com
NODE_ENV=production
```

**Or allow all origins** (less secure, but for testing):
```env
ALLOWED_ORIGINS=*
```

### Step 2: Redeploy Railway

After setting the environment variable, Railway should auto-redeploy. If not, trigger a manual deploy.

### Step 3: Test Connection

Open browser console and test:
```javascript
fetch('https://kina-resort-main-production.up.railway.app/api/health')
  .then(r => r.json())
  .then(console.log)
  .catch(console.error);
```

Should return: `{success: true, status: "healthy", ...}`

## 🧪 Testing Checklist

### Test 1: Local Backend
- [ ] Start local server: `npm run dev`
- [ ] Open: http://192.168.100.14:3000
- [ ] Check console: No CORS errors
- [ ] Try login: Should work with local backend

### Test 2: Verify API Endpoints
- [ ] Open: http://192.168.100.14:3000
- [ ] Check Network tab: All API requests go to local server (`http://192.168.100.14:3000/api/*`)
- [ ] Check console: No CORS errors
- [ ] Verify health endpoint: http://192.168.100.14:3000/health (should return JSON)

### Test 3: Verify CORS Headers

Open browser DevTools → Network tab → Click on a request → Headers:

Should see:
```
Access-Control-Allow-Origin: http://192.168.100.14:3000
Access-Control-Allow-Credentials: true
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS, PATCH
```

## 🔍 Debugging

### If CORS errors persist:

1. **Check Railway logs**:
   - Railway Dashboard → Deployments → View logs
   - Look for CORS warnings

2. **Check browser console**:
   - Look for exact error message
   - Check which URL it's trying to connect to

3. **Verify .env file**:
   - Make sure `CORS_ORIGINS` includes your IP
   - No spaces around commas
   - Restart server after changing .env

4. **Test with curl** (to verify backend):
   ```bash
   curl -H "Origin: http://192.168.100.14:3000" \
        -H "Access-Control-Request-Method: POST" \
        -H "Access-Control-Request-Headers: Content-Type" \
        -X OPTIONS \
        https://kina-resort-main-production.up.railway.app/api/auth/login \
        -v
   ```
   
   Should return `Access-Control-Allow-Origin` header.

## 📝 About the Other Errors

### 401 Unauthorized from OpenRouter
This is a **different service** (AI chat feature). To fix:
1. Check if you have OpenRouter API key configured
2. This is optional - you can disable AI features in `config.js`:
   ```javascript
   export const FEATURE_FLAGS = {
     ai: false,  // Already disabled
     weather: false
   };
   ```

### Permissions Policy Violation
- **Safe to ignore** - This is a Chrome browser warning
- Related to performance optimization
- Doesn't affect functionality

## 🎯 Quick Fix Summary

**For local development** (recommended):
1. ✅ Use local backend: Already configured
2. ✅ CORS fixed for local IP
3. ✅ Just run `npm run dev` and open http://192.168.100.14:3000

**For Railway production**:
1. ⚠️ Set `ALLOWED_ORIGINS` in Railway environment variables
2. ⚠️ Include `http://192.168.100.14:3000` in the list
3. ⚠️ Redeploy Railway

The frontend will automatically choose the right backend URL based on your setup!

