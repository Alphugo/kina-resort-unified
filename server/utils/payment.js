// Payment link signing helpers
import crypto from 'crypto';

export function generatePaymentToken(bookingId, email) {
  const secret = process.env.SESSION_SECRET || 'kina-default-secret';
  const payload = `${bookingId}.${email}`;
  return crypto.createHmac('sha256', secret).update(payload).digest('hex');
}

export function buildPaymentLink(req, booking) {
  const baseUrl = process.env.PUBLIC_BASE_URL || `${req.protocol}://${req.get('host')}`;
  const token = generatePaymentToken(booking.id, booking.guest_email);
  return `${baseUrl}/pay/${booking.id}?t=${token}`;
}

export function verifyPaymentToken(bookingId, email, token) {
  const expected = generatePaymentToken(bookingId, email);
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(token || ''));
}

