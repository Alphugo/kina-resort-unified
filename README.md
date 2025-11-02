# Kina Resort - Unified System

A unified resort management system combining the guest-facing website and admin dashboard.

## 🏗️ Project Structure

```
EMERGE/
├── public/          # Guest-facing frontend
├── admin/           # Admin dashboard frontend  
├── server/          # Unified backend (Express + Node.js)
└── ...

```

## 🚀 Quick Start

### Prerequisites
- Node.js (v18+)
- Supabase account (for database)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd EMERGE
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   - Copy `.env.example` to `.env`
   - Fill in your Supabase credentials:
     - `SUPABASE_URL`
     - `SUPABASE_SERVICE_ROLE_KEY`
     - Other required variables

4. **Setup database**
   - Run `RUN-THIS-IN-SUPABASE.sql` in your Supabase SQL Editor
   - Or use `QUICK-FIX-LOGIN.sql` for test users

5. **Start the server**
   ```bash
   npm start
   ```

6. **Access the application**
   - Guest site: `http://localhost:3000/`
   - Admin login: `http://localhost:3000/admin/login.html`

## 📝 Features

### Guest Features
- Browse resort facilities
- View packages and rooms
- Make reservations
- Account management

### Admin Features
- Dashboard analytics
- Booking management
- Room management
- User management
- Staff dashboard

## 🔐 Test Credentials

After running the SQL setup:

**Admin:**
- Email: `admin@kinaresort.com`
- Password: `password123`

**Staff:**
- Email: `staff@kinaresort.com`
- Password: `password123`

## 🛠️ Technology Stack

- **Frontend**: Vanilla JavaScript (ES6 Modules)
- **Backend**: Node.js + Express
- **Database**: Supabase (PostgreSQL)
- **Authentication**: JWT (customers) + Sessions (admin/staff)

## 📚 Documentation

See project root for detailed documentation:
- `DATABASE-UNIFICATION-COMPLETE.md` - Database setup
- `SETUP-GUIDE.md` - Detailed setup instructions
- `COMPLETE-SCHEMA-DOCUMENTATION.md` - Database schema

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Commit with clear messages
4. Push and create a pull request

## 📄 License

[Your License Here]

---

**Built with ❤️ for Kina Resort**
