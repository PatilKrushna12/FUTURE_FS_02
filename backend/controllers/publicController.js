import { leadRepo, productRepo } from '../utils/storageAdapter.js';
import {
  sanitizeEmail,
  sanitizePhone,
  sanitizeString,
} from '../utils/security.js';

export async function getPublicProducts(_req, res, next) {
  try {
    const products = await productRepo.findAll();
    return res.json({
      products: products.map((p) => ({
        id: p.id,
        name: p.name,
        brand: p.brand,
        category: p.category,
        price: p.price,
        description: p.description,
        inStock: p.inStock,
      })),
    });
  } catch (err) {
    return next(err);
  }
}

export async function submitPublicEnquiry(req, res, next) {
  try {
    const name = sanitizeString(req.body?.name, 120);
    const email = sanitizeEmail(req.body?.email);
    const phone = sanitizePhone(req.body?.phone);
    const product = sanitizeString(req.body?.product, 120);
    const notes = sanitizeString(req.body?.notes, 2000);

    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name.' });
    }
    if (!email) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!phone) {
      return res.status(400).json({ error: 'Please enter a valid mobile number (7–15 digits).' });
    }
    if (!product) {
      return res.status(400).json({ error: 'Please select a smartphone or accessory.' });
    }

    const products = await productRepo.findAll();
    const matched = products.find((p) => p.name.toLowerCase() === product.toLowerCase());
    const estimatedValue = matched ? Number(matched.price) || 0 : 0;

    const lead = await leadRepo.create({
      name,
      email,
      phone,
      product,
      source: 'Website Contact Form',
      status: 'New',
      followUpDate: null,
      estimatedValue,
      notes,
    });

    return res.status(201).json({
      message: 'Thank you! Your enquiry has been received. Our store team will contact you shortly.',
      referenceId: lead.id.slice(-6).toUpperCase(),
    });
  } catch (err) {
    return next(err);
  }
}
