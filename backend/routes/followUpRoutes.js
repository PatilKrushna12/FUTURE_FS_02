import express from 'express';
import {
  createFollowUp,
  deleteFollowUp,
  listFollowUps,
  updateFollowUp,
} from '../controllers/followUpController.js';
import { requireAuth, requireCsrfProtection } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', listFollowUps);
router.post('/', requireCsrfProtection, createFollowUp);
router.put('/:id', requireCsrfProtection, updateFollowUp);
router.delete('/:id', requireCsrfProtection, deleteFollowUp);

export default router;
