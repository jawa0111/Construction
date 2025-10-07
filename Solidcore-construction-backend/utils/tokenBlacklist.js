// Simple in-memory JWT blacklist. For production, replace with Redis or persistent store.
import jwt from 'jsonwebtoken';

// Map<token, expTimestampMs>
const blacklist = new Map();

export function addTokenToBlacklist(token) {
  try {
    const decoded = jwt.decode(token);
    // exp is in seconds; convert to ms. If no exp, default to 24h from now.
    const expMs = decoded?.exp ? decoded.exp * 1000 : Date.now() + 24 * 60 * 60 * 1000;
    blacklist.set(token, expMs);
  } catch (e) {
    // Still store token with short ttl to be safe
    blacklist.set(token, Date.now() + 60 * 60 * 1000); // 1h
  }
}

export function isTokenBlacklisted(token) {
  if (!token) return false;
  const exp = blacklist.get(token);
  if (!exp) return false;
  // Auto clean if expired
  if (Date.now() > exp) {
    blacklist.delete(token);
    return false;
  }
  return true;
}

// Optional periodic cleanup
export function cleanupBlacklist() {
  const now = Date.now();
  for (const [t, exp] of blacklist.entries()) {
    if (now > exp) blacklist.delete(t);
  }
}

// Run cleanup every hour
setInterval(cleanupBlacklist, 60 * 60 * 1000).unref?.();

export default { addTokenToBlacklist, isTokenBlacklisted };