// Audit logging utility
import { db } from '../db/databaseClient.js';

export async function logAudit({ userId, action, details, userRole, req }) {
  try {
    // Determine table name from action
    let tableName = 'users';
    if (action.includes('booking')) {
      tableName = 'bookings';
    } else if (action.includes('user')) {
      tableName = 'users';
    }
    
    const auditData = {
      user_id: userId,
      action,
      table_name: tableName,
      created_at: new Date().toISOString()
    };
    
    // Add optional fields if available
    if (details) {
      auditData.new_values = { details, role: userRole };
    }
    
    if (req) {
      // Extract IP address and convert to INET format if needed
      const ipAddr = req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;
      // Remove '::ffff:' prefix if present (IPv4-mapped IPv6)
      const cleanIp = ipAddr ? ipAddr.replace(/^::ffff:/, '') : null;
      if (cleanIp) {
        auditData.ip_address = cleanIp;
      }
      auditData.user_agent = req.get('user-agent');
    }
    
    // Extract record_id from details if present (e.g., "Created booking <id>")
    const idMatch = details.match(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i);
    if (idMatch) {
      auditData.record_id = idMatch[0];
    }
    
    const { data, error } = await db
      .from('audit_logs')
      .insert(auditData)
      .select();
    
    if (error) {
      console.error('Audit logging error:', error.message, error.details || '');
    } else {
      console.log('Audit log created:', action, 'by user:', userId);
    }
  } catch (error) {
    console.error('Audit logging exception:', error.message, error);
  }
  
  // Always return, don't block the main request
  return;
}

