import express from 'express';
import {
  addLeadNote,
  createLead,
  deleteLead,
  deleteLeadNote,
  exportLeadsCsv,
  getLeadById,
  getLeadNotes,
  listLeads,
  updateLead,
  updateLeadNote,
  updateLeadStatus,
} from '../controllers/leadController.js';
import { requireAuth, requireCsrfProtection } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.get('/export/csv', exportLeadsCsv);
router.get('/', listLeads);
router.post('/', requireCsrfProtection, createLead);
router.get('/:id', getLeadById);
router.put('/:id', requireCsrfProtection, updateLead);
router.delete('/:id', requireCsrfProtection, deleteLead);
router.patch('/:id/status', requireCsrfProtection, updateLeadStatus);

router.get('/:id/notes', getLeadNotes);
router.post('/:id/notes', requireCsrfProtection, addLeadNote);
router.put('/:id/notes/:noteId', requireCsrfProtection, updateLeadNote);
router.delete('/:id/notes/:noteId', requireCsrfProtection, deleteLeadNote);

export default router;
