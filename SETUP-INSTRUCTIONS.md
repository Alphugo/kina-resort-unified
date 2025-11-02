# Setup Instructions - Step by Step

## Fix: Missing Supabase Environment Variables

The server is trying to connect to Supabase but the environment variables are missing. Here are your options:

### Option 1: Use Mock Database (Quick Start - For Testing)

1. **Create a `.env` file in the root directory** (same folder as `package.json`)

2. **Add this content to `.env`**:
   ```env
   PORT=3000
   USE_MOCK_DB=true
   ```

3. **Start the server**:
   ```bash
   npm start
   ```

The server will use a mock database for testing without needing Supabase credentials.

### Option 2: Set Up Supabase (Production Ready)

1. **Create a Supabase account** (if you don't have one):
   - Go to https://supabase.com
   - Sign up for free
   - Create a new project

2. **Get your Supabase credentials**:
   - Go to your project dashboard
   - Click on "Settings" → "API"
   - Copy these values:
     - **Project URL** (this is your `SUPABASE_URL`)
     - **anon/public key** (this is your `SUPABASE_KEY` or `SUPABASE_ANON_KEY`)
     - **service_role key** (this is your `SUPABASE_SERVICE_ROLE_KEY`)

3. **Create a `.env` file in the root directory** with:
   ```env
   # Server Configuration
   PORT=3000
   SERVER_HOST=0.0.0.0
   NODE_ENV=development

   # Supabase Configuration (REQUIRED for production)
   SUPABASE_URL=https://your-project-id.supabase.co
   SUPABASE_KEY=your_anon_key_here
   SUPABASE_ANON_KEY=your_anon_key_here
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
   SUPABASE_SERVICE_KEY=your_service_role_key_here

   # JWT Secret (generate a random string)
   JWT_SECRET=your-random-secret-key-here

   # Session Secret (generate a random string)
   SESSION_SECRET=your-random-session-secret-here

   # Optional: Email Configuration
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASSWORD=your-app-password

   # Optional: Payment Gateway
   PAYMONGO_SECRET_KEY=your_paymongo_key
   PAYMONGO_PUBLIC_KEY=your_paymongo_public_key

   # Public Base URL
   PUBLIC_BASE_URL=http://localhost:3000
   ```

4. **Replace the placeholder values** with your actual Supabase credentials

5. **Start the server**:
   ```bash
   npm start
   ```

### Option 3: Use Existing .env from Old Projects

If you already have `.env` files in the old project folders:

1. **Check `kina-dashboard-main/.env`** or **`Kina_Resort_Guest-main/server/.env`**
2. **Copy the Supabase values** to a new `.env` file in the root directory
3. **Update the variable names** if needed:
   - Old: `SUPABASE_KEY` → New: `SUPABASE_ANON_KEY` or `SUPABASE_KEY` (both work)
   - Old: `SUPABASE_SERVICE_ROLE_KEY` → Keep as is

## Quick Start (Recommended for First Time)

For the fastest setup, use **Option 1** (Mock Database):

1. Create `.env` file with just:
   ```env
   PORT=3000
   USE_MOCK_DB=true
   ```

2. Run:
   ```bash
   npm start
   ```

3. The server will start on http://localhost:3000

4. You can test the guest frontend and admin dashboard with mock data.

## Verifying Setup

After starting the server, you should see:
```
🧪 Will use MOCK database (USE_MOCK_DB=true or Supabase env vars missing)
🚀 Kina Resort Unified Server running on http://0.0.0.0:3000
📡 Guest frontend: http://0.0.0.0:3000/
📊 Admin dashboard: http://0.0.0.0:3000/admin/
📚 API endpoint: http://0.0.0.0:3000/api
```

If you see errors, check:
- `.env` file exists in the root directory
- No syntax errors in `.env` (no quotes needed around values)
- All required variables are set (for Supabase setup)

## Next Steps

Once the server is running:
- **Guest Frontend**: http://localhost:3000/
- **Admin Dashboard**: http://localhost:3000/admin/
- **API Health Check**: http://localhost:3000/health

