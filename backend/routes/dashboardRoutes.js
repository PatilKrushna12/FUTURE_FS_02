import express from 'express';
import { getDashboardAnalytics, getDashboardStats } from '../controllers/dashboardController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.get('/stats', getDashboardStats);
router.get('/analytics', getDashboardAnalytics);

export default router;
