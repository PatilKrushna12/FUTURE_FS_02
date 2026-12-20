import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  changePassword,
  getMe,
  getSetupStatus,
  login,
  logout,
  setupFirstAdmin,
  updateProfile,
} from '../controllers/authController.js';
import { requireAuth, requireCsrfProtection } from '../middleware/auth.js';

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please wait a few minutes and try again.' },
});

router.get('/setup-status', getSetupStatus);
router.post('/setup', authLimiter, requireCsrfProtection, setupFirstAdmin);
router.post('/login', authLimiter, requireCsrfProtection, login);
router.post('/logout', requireCsrfProtection, logout);
router.get('/me', requireAuth, getMe);
router.put('/profile', requireAuth, requireCsrfProtection, updateProfile);
router.put('/password', requireAuth, requireCsrfProtection, changePassword);

export default router;
