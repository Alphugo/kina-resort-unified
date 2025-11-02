// Database Client Factory
// Returns either mock or real Supabase client based on environment

import mockClient from './mockDatabaseClient.js';
import { supabaseWrapper, getSupabaseService, getSupabaseAnonService } from './supabaseClient.js';

// Determine which client to use
// Use mock if explicitly enabled OR if Supabase env vars are missing
const useMock = process.env.USE_MOCK_DB === 'true' || 
                !process.env.SUPABASE_URL || 
                !process.env.SUPABASE_SERVICE_ROLE_KEY;

let realSupabase = null;
let realSupabaseAnon = null;

function initializeRealSupabase() {
  if (!realSupabase) {
    try {
      realSupabase = getSupabaseService();
      realSupabaseAnon = getSupabaseAnonService();
    } catch (error) {
      console.warn('⚠️  Failed to initialize Supabase, falling back to mock:', error.message);
      return null;
    }
  }
  return realSupabase;
}

// Create database client wrapper (lazy initialization)
function createDatabaseClient() {
  if (useMock) {
    return mockClient;
  }
  
  // Lazy initialization - only when actually used
  const supabase = initializeRealSupabase();
  if (!supabase) {
    console.warn('⚠️  Supabase not available, using mock client');
    return mockClient;
  }
  
  // Return Supabase client with unified interface
  return supabaseWrapper;
}

// Create auth client wrapper (lazy initialization)
function createAuthClient() {
  if (useMock) {
    return mockClient.auth;
  }
  
  // Lazy initialization - only when actually used
  const supabase = initializeRealSupabase();
  if (!supabase) {
    console.warn('⚠️  Supabase not available, using mock auth');
    return mockClient.auth;
  }
  
  return {
    admin: {
      createUser: (userData) => getSupabaseService().auth.admin.createUser(userData),
      deleteUser: (userId) => getSupabaseService().auth.admin.deleteUser(userId),
      getUserById: (userId) => getSupabaseService().auth.admin.getUserById(userId),
      listUsers: () => getSupabaseService().auth.admin.listUsers()
    },
    signInWithPassword: (credentials) => getSupabaseAnonService().auth.signInWithPassword(credentials),
    resetPasswordForEmail: (email, options) => getSupabaseAnonService().auth.resetPasswordForEmail(email, options)
  };
}

// Create lazy instances that only initialize when accessed
let dbInstance = null;
let dbAuthInstance = null;

// Proxy object that initializes on first access
export const db = new Proxy({}, {
  get(target, prop) {
    if (!dbInstance) {
      dbInstance = createDatabaseClient();
    }
    // If accessing 'from', return the function directly
    if (prop === 'from') {
      return (table) => dbInstance.from(table);
    }
    // For other properties (like 'auth'), return them
    return dbInstance[prop];
  }
});

// Auth client with lazy initialization
export const dbAuth = new Proxy({}, {
  get(target, prop) {
    if (!dbAuthInstance) {
      dbAuthInstance = createAuthClient();
    }
    return dbAuthInstance[prop];
  }
});

// Export factory functions for testing
export { createDatabaseClient, createAuthClient, mockClient };

// Log which client will be used
if (useMock) {
  console.log('🧪 Will use MOCK database (USE_MOCK_DB=true or Supabase env vars missing)');
} else {
  console.log('🔗 Will use REAL Supabase database');
  console.log('   To use mock database, set USE_MOCK_DB=true in .env');
}

