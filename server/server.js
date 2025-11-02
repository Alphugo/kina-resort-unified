import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import session from 'express-session';

// Import routes
import authRoutes from './routes/auth.js';
import packagesRoutes from './routes/packages.js';
import bookingsRoutes from './routes/bookings.js';
import usersRoutes from './routes/users.js';
import settingsRoutes from './routes/settings.js';

// Import dashboard routes (will be created)
// import dashboardRoutes from './routes/dashboard.js';
// import adminUsersRoutes from './routes/adminUsers.js';
// import adminRoomsRoutes from './routes/adminRooms.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.SERVER_HOST || '0.0.0.0';

// Get directory paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import unified database client (replaces direct Supabase client)
import { db } from './db/databaseClient.js';

// HTTPS Enforcement (Production only)
if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    if (req.header('x-forwarded-proto') !== 'https') {
      return res.redirect(`https://${req.header('host')}${req.url}`);
    }
    next();
  });
}

// Middleware
const isProd = process.env.NODE_ENV === 'production';

// CORS configuration
// Helper function to validate origin
function isValidOrigin(origin, allowedOrigins) {
  if (!origin) return false;
  return allowedOrigins.some(allowed => {
    // Support wildcards and exact matches
    if (allowed === '*') return true;
    if (allowed === origin) return true;
    // Support protocol + host matching
    return origin.startsWith(allowed);
  });
}

if (!isProd) {
  const devOrigins = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  // Default development origins
  const defaultOrigins = [
    'http://localhost:5500',
    'http://127.0.0.1:5500',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://192.168.100.14:3000', // Local network IP
    'http://192.168.1.0/24', // Allow any 192.168.1.x
    'http://192.168.100.0/24', // Allow any 192.168.100.x
    'https://strylith.github.io',
    'https://strylith.github.io/Kina-Resort-main'
  ];

  const origins = devOrigins.length ? [...devOrigins, ...defaultOrigins] : defaultOrigins;

  app.use(cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) {
        return callback(null, true);
      }
      
      // Check if origin is in allowed list
      if (isValidOrigin(origin, origins)) {
        return callback(null, true);
      }
      
      // Allow local network IPs (192.168.x.x, 10.x.x.x, 172.16-31.x.x)
      const ipPattern = /^https?:\/\/(192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+):\d+$/;
      if (ipPattern.test(origin)) {
        return callback(null, true);
      }
      
      console.warn(`⚠️  CORS: Blocked origin: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    exposedHeaders: ['Content-Type', 'Authorization'],
    optionsSuccessStatus: 200
  }));

  app.options('*', (req, res) => {
    const origin = req.headers.origin;
    if (origin && isValidOrigin(origin, origins)) {
      res.header('Access-Control-Allow-Origin', origin);
    } else {
      res.header('Access-Control-Allow-Origin', '*');
    }
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    res.header('Access-Control-Allow-Credentials', 'true');
    res.sendStatus(200);
  });
} else {
  // Production CORS
  const allowedOrigins = process.env.ALLOWED_ORIGINS 
    ? process.env.ALLOWED_ORIGINS.split(',').map(s => s.trim())
    : ['*']; // Default to allow all in production if not specified
  
  app.use(cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }
      
      if (isValidOrigin(origin, allowedOrigins)) {
        return callback(null, true);
      }
      
      console.warn(`⚠️  CORS: Blocked origin in production: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  }));
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration (for admin/staff)
app.use(session({
  secret: process.env.SESSION_SECRET || 'kina-default-secret-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Serve static files
// Guest frontend at root
app.use(express.static(path.join(__dirname, '..', 'public')));

// Admin dashboard at /admin
app.use('/admin', express.static(path.join(__dirname, '..', 'admin')));

// Import utility functions
const { sendEmail } = await import('./utils/email.js');
const { logAudit } = await import('./utils/audit.js');
const sessionAuth = await import('./middleware/sessionAuth.js');
const requireAuth = sessionAuth.requireAuth;
const requireRole = sessionAuth.requireRole;

// Root endpoint - redirect to guest frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    const { count } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true });
    
    res.json({
      success: true,
      status: 'healthy',
      database: 'connected',
      server: 'running',
      users: count || 0,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      status: 'unhealthy',
      database: 'disconnected',
      error: error.message
    });
  }
});

// API Routes - Guest routes
app.use('/api/auth', authRoutes);
app.use('/api/packages', packagesRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/settings', settingsRoutes);

// Admin routes - Dashboard endpoints
app.get('/api/dashboard/stats', requireAuth, requireRole(['admin']), async (req, res) => {
  try {
    const { data: bookings, error } = await db
      .from('bookings')
      .select('*');
    
    if (error) throw error;
    
    const totalBookings = bookings.length;
    const pendingBookings = bookings.filter(b => b.status === 'pending').length;
    const confirmedBookings = bookings.filter(b => b.status === 'confirmed').length;
    const cancelledBookings = bookings.filter(b => b.status === 'cancelled').length;
    
    const occupancyRate = totalBookings > 0 ? Math.round((confirmedBookings / totalBookings) * 100) : 0;
    const dailyRevenue = confirmedBookings * 1500; // Assuming ₱1500 per booking
    
    res.json({
      totalBookings,
      occupancyRate,
      dailyRevenue,
      pendingBookings,
      confirmedBookings,
      cancelledBookings
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

app.get('/api/dashboard/staff', requireAuth, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    const { data: checkIns } = await db
      .from('bookings')
      .select('*')
      .eq('check_in', today)
      .in('status', ['confirmed', 'pending']);
    
    const { data: checkOuts } = await db
      .from('bookings')
      .select('*')
      .eq('check_out', today)
      .in('status', ['confirmed', 'pending']);
    
    const { data: assignedBookings } = await db
      .from('bookings')
      .select('*')
      .in('status', ['pending'])
      .limit(20);
    
    res.json({
      checkIns: checkIns || [],
      checkOuts: checkOuts || [],
      assignedBookings: assignedBookings || []
    });
  } catch (error) {
    console.error('Staff dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch staff dashboard data' });
  }
});

// API root
app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'Kina Resort Unified API',
    version: '2.0.0',
    endpoints: {
      auth: '/api/auth',
      bookings: '/api/bookings',
      packages: '/api/packages',
      users: '/api/users',
      settings: '/api/settings',
      dashboard: '/api/dashboard',
      adminUsers: '/api/admin/users',
      adminRooms: '/api/admin/rooms'
    },
    timestamp: new Date().toISOString()
  });
});

// Initialize database and start server
async function startServer() {
  try {
    // Database client is initialized via db/databaseClient.js
    // It will use mock DB if USE_MOCK_DB=true or NODE_ENV=test
    
    // Seed default packages if using mock database
    if (process.env.USE_MOCK_DB === 'true' || process.env.NODE_ENV === 'test') {
      const { mockClient } = await import('./db/databaseClient.js');
      
      console.log('🧩 Seeding default packages for mock database...');
      mockClient.seed('packages', [
        // Rooms
        {
          id: 1,
          title: 'Standard Room',
          category: 'rooms',
          price: '₱1,500/night',
          capacity: 4,
          description: 'Comfortable rooms with air conditioning, family-sized bed and private bathroom. All 4 rooms are identically designed with modern amenities and stunning garden views.',
          image_url: 'images/kina1.jpg',
          created_at: new Date().toISOString()
        },
        {
          id: 2,
          title: 'Ocean View Room',
          category: 'rooms',
          price: '₱1,500/night',
          capacity: 4,
          description: 'Room with balcony overlooking the ocean, perfect for sunset views.',
          image_url: 'images/kina2.jpg',
          created_at: new Date().toISOString()
        },
        {
          id: 3,
          title: 'Deluxe Suite',
          category: 'rooms',
          price: '₱1,500/night',
          capacity: 4,
          description: 'Spacious suite with separate living area, mini-fridge, and premium amenities.',
          image_url: 'images/kina3.jpg',
          created_at: new Date().toISOString()
        },
        {
          id: 4,
          title: 'Premium King',
          category: 'rooms',
          price: '₱1,500/night',
          capacity: 4,
          description: 'Executive comfort with elegant design and premium furnishings.',
          image_url: 'images/resort1.JPG',
          created_at: new Date().toISOString()
        },
        // Cottages
        {
          id: 5,
          title: 'Standard Cottage',
          category: 'cottages',
          price: '₱400',
          capacity: 8,
          description: 'Private cottage with basic amenities.',
          image_url: 'images/cottage_1.JPG',
          created_at: new Date().toISOString()
        },
        {
          id: 6,
          title: 'Open Cottage',
          category: 'cottages',
          price: '₱300',
          capacity: 8,
          description: 'Cozy cottage surrounded by tropical gardens, perfect for peaceful relaxation.',
          image_url: 'images/cottage_2.JPG',
          created_at: new Date().toISOString()
        },
        {
          id: 7,
          title: 'Family Cottage',
          category: 'cottages',
          price: '₱500',
          capacity: 8,
          description: 'A spacious, open-air cottage with tables and chairs, ideal for daytime relaxation, dining, and gatherings.',
          image_url: 'images/kina1.jpg',
          created_at: new Date().toISOString()
        },
        // Function Halls
        {
          id: 8,
          title: 'Grand Function Hall',
          category: 'function-halls',
          price: '₱10,000+',
          capacity: 100,
          description: 'Spacious hall perfect for weddings, conferences, and large events. Includes tables, chairs, sound system, and air conditioning.',
          image_url: 'images/Function Hall.JPG',
          created_at: new Date().toISOString()
        },
        {
          id: 9,
          title: 'Intimate Function Hall',
          category: 'function-halls',
          price: '₱10,000+',
          capacity: 100,
          description: 'Cozy hall ideal for birthday parties, meetings, and gatherings. Perfect for smaller celebrations with modern amenities.',
          image_url: 'images/Function Hall.JPG',
          created_at: new Date().toISOString()
        }
      ]);
      console.log('✅ Default packages seeded');
    }
    
    // Load mock routes if needed
    if (process.env.USE_MOCK_DB === 'true' || process.env.NODE_ENV === 'test') {
      try {
        const { default: mockBookingsRoutes } = await import('./routes/mockBookings.js');
        app.use('/mock', mockBookingsRoutes);
        console.log('🧪 Mock API routes registered at /mock');
      } catch (error) {
        console.error('❌ Failed to load mock routes:', error);
      }
    }
    
    // Test database connection (uses unified client, respects USE_MOCK_DB)
    try {
      const { data, error } = await db.from('users').select('count').limit(1);
      if (error) {
        console.error('⚠️  Database connection warning:', error.message);
      } else {
        const dbType = process.env.USE_MOCK_DB === 'true' ? 'Mock' : 'Supabase';
        console.log(`✅ Database connection successful (using ${dbType})`);
      }
    } catch (err) {
      console.error('⚠️  Database connection error:', err.message);
    }
    
    // 404 handler (must be after all route registrations)
    app.use((req, res) => {
      // If request is for admin routes, serve admin 404
      if (req.path.startsWith('/admin')) {
        return res.status(404).sendFile(path.join(__dirname, '..', 'admin', 'index.html'));
      }
      // Otherwise serve guest frontend (SPA will handle routing)
      res.status(404).sendFile(path.join(__dirname, '..', 'public', 'index.html'));
    });

    // Error handler
    app.use((err, req, res, next) => {
      console.error('Server error:', err);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    });
    
    // Start server
    app.listen(PORT, HOST, () => {
      console.log(`🚀 Kina Resort Unified Server running on http://${HOST}:${PORT}`);
      console.log(`📡 Guest frontend: http://${HOST}:${PORT}/`);
      console.log(`📊 Admin dashboard: http://${HOST}:${PORT}/admin/`);
      console.log(`📚 API endpoint: http://${HOST}:${PORT}/api`);
      console.log(`🏥 Health check: http://${HOST}:${PORT}/health`);
      if (process.env.USE_MOCK_DB === 'true') {
        console.log(`🧪 Mock API endpoint: http://${HOST}:${PORT}/mock`);
      }
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

export default app;

