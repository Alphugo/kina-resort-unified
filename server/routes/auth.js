import express from 'express';
import jwt from 'jsonwebtoken';
import { db, dbAuth } from '../db/databaseClient.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Helper function to generate JWT token
const generateToken = (userId, email = null, userMetadata = {}) => {
  const secret = process.env.JWT_SECRET || 'test-secret-key-for-tests';
  const payload = { 
    userId, 
    email,
    user_metadata: userMetadata,
    ...userMetadata 
  };
  return jwt.sign(payload, secret, { expiresIn: '7d' });
};

// Handle admin/staff login (session-based)
async function handleAdminStaffLogin(req, res, email, password, userType) {
  try {
    console.log(`[Admin/Staff Login] Attempt: email=${email}, userType=${userType}`);
    const bcrypt = (await import('bcryptjs')).default;
    const { logAudit } = await import('../utils/audit.js');

    // Use unified database client (respects USE_MOCK_DB setting)
    // The db wrapper uses service role key for admin/staff table access
    const { data: user, error } = await db
      .from('users')
      .select('*')
      .eq('email', email)
      .single();
    
    console.log(`[Admin/Staff Login] User lookup result:`, { 
      found: !!user, 
      error: error?.message || null,
      userId: user?.id || null,
      role: user?.role || null
    });

    // Better error logging for debugging
    if (error) {
      console.error('Database error during login:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      
      // Check if it's a "not found" vs other database error
      if (error.code === 'PGRST116' || error.message?.includes('No rows')) {
        return res.status(401).json({ 
          success: false, 
          error: 'Invalid email or password - User not found' 
        });
      }
      
      return res.status(500).json({ 
        success: false, 
        error: 'Database error. Please check server logs.' 
      });
    }

    if (!user) {
      console.warn(`Login attempt with non-existent email: ${email}`);
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid email or password' 
      });
    }

    // Check if user is active
    if (!user.is_active) {
      return res.status(403).json({ 
        success: false, 
        error: 'Account is deactivated' 
      });
    }

    // Verify user type matches
    if (user.role !== userType) {
      return res.status(403).json({ 
        success: false, 
        error: `This account is not authorized as ${userType}` 
      });
    }

    // Verify password (bcrypt)
    console.log(`[Admin/Staff Login] Verifying password for user: ${user.email}`);
    const validPassword = await bcrypt.compare(password, user.password);
    console.log(`[Admin/Staff Login] Password valid: ${validPassword}`);
    
    if (!validPassword) {
      console.warn(`[Admin/Staff Login] Invalid password for user: ${email}`);
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid credentials' 
      });
    }
    
    console.log(`[Admin/Staff Login] Password verified successfully for: ${email}`);

    // Create session
    req.session.user = {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role
    };
    
    console.log(`[Admin/Staff Login] Session created for user: ${email}, role: ${user.role}`);

    // Log audit
    await logAudit({
      userId: user.id,
      action: 'user_login',
      details: `User logged in from ${req.ip}`,
      userRole: user.role,
      req
    });

    // Update last login
    await db
      .from('users')
      .update({ last_login: new Date().toISOString() })
      .eq('id', user.id);

    res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role
      },
      redirectPath: user.role === 'admin' ? '/admin/admin-dashboard.html' : '/admin/staff-dashboard.html'
    });
  } catch (error) {
    console.error('Admin/Staff login error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
};

// Handle customer login (JWT-based)
async function handleCustomerLogin(req, res, email, password) {
  try {
    // Verify password using anon client
    const { data: signInData, error: signInError } = await dbAuth.signInWithPassword({
      email,
      password
    });

    if (signInError || !signInData.user) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid email or password' 
      });
    }

    // Get user profile
    const { data: profile, error: profileError } = await db
      .from('users')
      .select('*')
      .eq('id', signInData.user.id)
      .single();

    if (profileError) {
      return res.status(404).json({ 
        success: false, 
        error: 'User profile not found' 
      });
    }

    // Generate token with user info
    const token = generateToken(
      signInData.user.id,
      profile.email,
      { 
        firstName: profile.first_name, 
        lastName: profile.last_name 
      }
    );

    res.json({
      success: true,
      user: {
        id: profile.id,
        email: profile.email,
        firstName: profile.first_name,
        lastName: profile.last_name,
        memberSince: profile.member_since,
        loyaltyPoints: profile.loyalty_points,
        totalBookings: profile.total_bookings
      },
      token,
      redirectPath: '/' // Guest homepage
    });
  } catch (error) {
    console.error('Customer login error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
};

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ 
        success: false, 
        error: 'All fields are required' 
      });
    }

    // Create user in Auth
    const { data: authData, error: authError } = await dbAuth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        firstName,
        lastName
      }
    });

    if (authError) {
      return res.status(400).json({ 
        success: false, 
        error: authError.message 
      });
    }

    // Create user profile in users table
    const { error: profileError } = await db
      .from('users')
      .insert({
        id: authData.user.id,
        email: email,
        first_name: firstName,
        last_name: lastName,
        member_since: new Date().toISOString(),
        loyalty_points: 0,
        total_bookings: 0
      });

    if (profileError) {
      // User created but profile failed - delete auth user
      await dbAuth.admin.deleteUser(authData.user.id);
      return res.status(500).json({ 
        success: false, 
        error: 'Failed to create user profile' 
      });
    }

    // Generate token with user info
    const token = generateToken(
      authData.user.id,
      email,
      { firstName, lastName }
    );

    res.json({
      success: true,
      user: {
        id: authData.user.id,
        email: email,
        firstName,
        lastName
      },
      token
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
});

// POST /api/auth/login - Unified login for customers and admin/staff
router.post('/login', async (req, res) => {
  try {
    const { email, password, userType } = req.body;
    
    console.log(`[Login] Request received:`, { 
      email: email ? email.substring(0, 3) + '***' : 'missing',
      hasPassword: !!password,
      userType: userType || 'customer'
    });

    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email and password required' 
      });
    }

    // If userType is provided and is admin/staff, use session-based auth
    if (userType === 'admin' || userType === 'staff') {
      console.log(`[Login] Routing to admin/staff login handler`);
      return await handleAdminStaffLogin(req, res, email, password, userType);
    }
    
    console.log(`[Login] Routing to customer login handler`);

    // Otherwise, try customer login via Supabase Auth (JWT)
    return await handleCustomerLogin(req, res, email, password);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
});

// POST /api/auth/logout
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    // In this implementation, JWT tokens are stateless
    // Client should simply discard the token
    res.json({ 
      success: true, 
      message: 'Logged out successfully' 
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email required' 
      });
    }

    // Send password reset email
    const { error } = await dbAuth.resetPasswordForEmail(email, {
      redirectTo: 'http://localhost:5500/#/auth'
    });

    if (error) {
      return res.status(400).json({ 
        success: false, 
        error: error.message 
      });
    }

    res.json({ 
      success: true, 
      message: 'Password reset email sent' 
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
});

// GET /api/auth/me - Check current user (supports both JWT and session)
router.get('/me', async (req, res) => {
  try {
    // Check if user has session (admin/staff)
    if (req.session && req.session.user) {
      return res.json({
        success: true,
        user: {
          id: req.session.user.id,
          email: req.session.user.email,
          full_name: req.session.user.full_name,
          role: req.session.user.role
        }
      });
    }

    // Check if user has JWT token (customer)
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        error: 'Not authenticated' 
      });
    }

    // Verify JWT token
    const jwt = (await import('jsonwebtoken')).default;
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'test-secret-key-for-tests');
    } catch (jwtError) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid or expired token' 
      });
    }

    // Get customer profile
    const { data: profile, error } = await db
      .from('users')
      .select('*')
      .eq('id', decoded.userId)
      .single();

    if (error) {
      return res.status(404).json({ 
        success: false, 
        error: 'User profile not found' 
      });
    }

    res.json({
      success: true,
      user: {
        id: profile.id,
        email: profile.email,
        firstName: profile.first_name,
        lastName: profile.last_name,
        memberSince: profile.member_since,
        loyaltyPoints: profile.loyalty_points,
        totalBookings: profile.total_bookings
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
});

export default router;
