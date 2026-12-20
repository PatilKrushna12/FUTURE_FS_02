import { adminRepo } from '../utils/storageAdapter.js';
import { getDbModeLabel } from '../config/db.js';
import {
  clearSessionCookie,
  createSessionToken,
  hashPassword,
  sanitizeEmail,
  sanitizePhone,
  sanitizeString,
  serializeDoc,
  setSessionCookie,
  verifyPassword,
} from '../utils/security.js';

let setupLockedInFlight = false;

export async function getSetupStatus(_req, res, next) {
  try {
    const count = await adminRepo.count();
    const envConfigured = Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD);
    return res.json({
      needsSetup: count === 0 && !envConfigured,
      dbMode: getDbModeLabel(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function setupFirstAdmin(req, res, next) {
  try {
    if (setupLockedInFlight) {
      return res.status(409).json({ error: 'Setup is already in progress.' });
    }
    setupLockedInFlight = true;

    const envConfigured = Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD);
    const existingCount = await adminRepo.count();
    if (existingCount > 0 || envConfigured) {
      return res.status(403).json({
        error: 'An admin account has already been configured. Please sign in instead.',
      });
    }

    const name = sanitizeString(req.body?.name, 100);
    const email = sanitizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const storeName = sanitizeString(req.body?.storeName, 120) || 'MobileStore Showroom';

    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name.' });
    }
    if (!email) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    }

    const passwordHash = await hashPassword(password);
    const admin = await adminRepo.create({
      name,
      email,
      passwordHash,
      role: 'Owner',
      storeName,
      phone: '',
    });

    const token = createSessionToken(admin);
    setSessionCookie(res, token);
    return res.status(201).json({
      message: 'Admin account created successfully.',
      admin: serializeDoc(admin),
    });
  } catch (err) {
    return next(err);
  } finally {
    setupLockedInFlight = false;
  }
}

export async function login(req, res, next) {
  try {
    const email = sanitizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const admin = await adminRepo.findByEmail(email);
    if (!admin) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await verifyPassword(password, admin.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = createSessionToken(admin);
    setSessionCookie(res, token);
    return res.json({
      message: 'Signed in successfully.',
      admin: serializeDoc(admin),
    });
  } catch (err) {
    return next(err);
  }
}

export function logout(_req, res) {
  clearSessionCookie(res);
  return res.json({ message: 'Signed out successfully.' });
}

export function getMe(req, res) {
  return res.json({
    admin: req.admin,
    dbMode: getDbModeLabel(),
  });
}

export async function updateProfile(req, res, next) {
  try {
    const name = sanitizeString(req.body?.name, 100);
    const storeName = sanitizeString(req.body?.storeName, 120);
    const rawPhone = sanitizeString(req.body?.phone, 30);
    const phone = rawPhone ? sanitizePhone(rawPhone) : '';

    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Please enter a valid full name.' });
    }
    if (rawPhone && !phone) {
      return res.status(400).json({ error: 'Please enter a valid phone number.' });
    }

    const updated = await adminRepo.updateById(req.admin.id, {
      name,
      storeName: storeName || 'MobileStore Showroom',
      phone,
    });
    if (!updated) {
      return res.status(404).json({ error: 'Admin profile not found.' });
    }
    return res.json({
      message: 'Profile updated successfully.',
      admin: serializeDoc(updated),
    });
  } catch (err) {
    return next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required.' });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters long.' });
    }

    const admin = await adminRepo.findById(req.admin.id);
    if (!admin) {
      return res.status(404).json({ error: 'Admin account not found.' });
    }

    const valid = await verifyPassword(currentPassword, admin.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }

    const passwordHash = await hashPassword(newPassword);
    await adminRepo.updateById(admin._id, { passwordHash });

    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    return next(err);
  }
}
