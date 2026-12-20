import express from 'express';
import rateLimit from 'express-rate-limit';
import { getPublicProducts, submitPublicEnquiry } from '../controllers/publicController.js';

const router = express.Router();

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many enquiries submitted recently. Please try again in a few minutes.' },
});

router.get('/products', getPublicProducts);
router.post('/enquiries', enquiryLimiter, submitPublicEnquiry);

export default router;
