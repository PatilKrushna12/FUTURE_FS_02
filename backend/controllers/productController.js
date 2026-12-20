import { PRODUCT_CATEGORIES } from '../models/Product.js';
import { productRepo } from '../utils/storageAdapter.js';
import { sanitizeNumber, sanitizeString } from '../utils/security.js';

export async function listProducts(_req, res, next) {
  try {
    const products = await productRepo.findAll();
    return res.json({ products, categories: PRODUCT_CATEGORIES });
  } catch (err) {
    return next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const name = sanitizeString(req.body?.name, 140);
    const brand = sanitizeString(req.body?.brand, 80);
    const category = PRODUCT_CATEGORIES.includes(req.body?.category)
      ? req.body.category
      : 'Smartphones';
    const price = sanitizeNumber(req.body?.price, -1, 0);
    const stock = Math.floor(sanitizeNumber(req.body?.stock, 0, 0));
    const description = sanitizeString(req.body?.description, 600);
    const inStock = req.body?.inStock !== undefined ? Boolean(req.body.inStock) : stock > 0;

    if (!name) return res.status(400).json({ error: 'Product name is required.' });
    if (!brand) return res.status(400).json({ error: 'Brand name is required.' });
    if (price < 0 || req.body?.price === undefined || req.body?.price === '') {
      return res.status(400).json({ error: 'Please provide a valid price.' });
    }

    const product = await productRepo.create({
      name,
      brand,
      category,
      price,
      stock,
      description,
      inStock,
    });
    return res.status(201).json({ message: 'Product added.', product });
  } catch (err) {
    return next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const id = sanitizeString(req.params.id, 40);
    const existing = await productRepo.findById(id);
    if (!existing) return res.status(404).json({ error: 'Product not found.' });

    const name = req.body?.name !== undefined ? sanitizeString(req.body.name, 140) : existing.name;
    const brand = req.body?.brand !== undefined ? sanitizeString(req.body.brand, 80) : existing.brand;
    const category = PRODUCT_CATEGORIES.includes(req.body?.category)
      ? req.body.category
      : existing.category;
    const price =
      req.body?.price !== undefined ? sanitizeNumber(req.body.price, existing.price, 0) : existing.price;
    const stock =
      req.body?.stock !== undefined
        ? Math.floor(sanitizeNumber(req.body.stock, existing.stock, 0))
        : existing.stock;
    const description =
      req.body?.description !== undefined
        ? sanitizeString(req.body.description, 600)
        : existing.description;
    const inStock = req.body?.inStock !== undefined ? Boolean(req.body.inStock) : stock > 0;

    if (!name) return res.status(400).json({ error: 'Product name is required.' });
    if (!brand) return res.status(400).json({ error: 'Brand name is required.' });

    const product = await productRepo.updateById(id, {
      name,
      brand,
      category,
      price,
      stock,
      description,
      inStock,
    });
    return res.json({ message: 'Product updated.', product });
  } catch (err) {
    return next(err);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const id = sanitizeString(req.params.id, 40);
    const removed = await productRepo.deleteById(id);
    if (!removed) return res.status(404).json({ error: 'Product not found.' });
    return res.json({ message: 'Product deleted.' });
  } catch (err) {
    return next(err);
  }
}
