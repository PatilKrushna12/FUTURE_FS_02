import { adminRepo } from '../utils/storageAdapter.js';
import { SESSION_COOKIE_NAME, verifySessionToken } from '../utils/security.js';

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[SESSION_COOKIE_NAME];
    const payload = verifySessionToken(token);
    if (!payload) {
      return res.status(401).json({ error: 'Authentication required. Please sign in.' });
    }

    const admin = await adminRepo.findById(payload.sub);
    if (!admin) {
      return res.status(401).json({ error: 'Session expired or account removed.' });
    }

    req.admin = {
      id: String(admin._id),
      name: admin.name,
      email: admin.email,
      role: admin.role,
      storeName: admin.storeName,
      phone: admin.phone || '',
      createdAt: admin.createdAt,
    };
    return next();
  } catch (err) {
    return next(err);
  }
}

export function requireCsrfProtection(req, res, next) {
  const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS']);
  if (safeMethods.has(req.method)) return next();

  const customHeader = req.get('X-Requested-With');
  if (customHeader === 'MobileStoreCRM') {
    return next();
  }

  const origin = req.get('Origin');
  const host = (req.get('X-Forwarded-Host') || req.get('Host') || '').split(',')[0].trim();
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        return next();
      }
    } catch {
      return res.status(403).json({ error: 'Invalid request origin.' });
    }
  }

  return res.status(403).json({ error: 'Request verification failed.' });
}
