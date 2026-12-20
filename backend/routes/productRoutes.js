import express from 'express';
import {
  createProduct,
  deleteProduct,
  listProducts,
  updateProduct,
} from '../controllers/productController.js';
import { requireAuth, requireCsrfProtection } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', listProducts);
router.post('/', requireCsrfProtection, createProduct);
router.put('/:id', requireCsrfProtection, updateProduct);
router.delete('/:id', requireCsrfProtection, deleteProduct);

export default router;
