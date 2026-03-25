import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticate, AuthRequest } from '../middleware/auth';
import * as Product from '../models/product';

const router = Router();

// List products (public)
router.get('/', asyncHandler(async (req, res) => {
  const { category, min_price, max_price, limit, offset } = req.query;
  
  const products = await Product.getProducts({
    category: category as string,
    min_price: min_price ? parseFloat(min_price as string) : undefined,
    max_price: max_price ? parseFloat(max_price as string) : undefined,
    limit: limit ? parseInt(limit as string) : undefined,
    offset: offset ? parseInt(offset as string) : undefined
  });
  
  res.json(products);
}));

// Get categories
router.get('/categories', asyncHandler(async (req, res) => {
  const categories = await Product.getProductCategories();
  res.json(categories);
}));

// Get single product
router.get('/:id', asyncHandler(async (req, res) => {
  const product = await Product.getProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(product);
}));

// Create product (authenticated)
router.post('/', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const product = await Product.createProduct({
    ...req.body,
    seller_id: req.userId!
  });
  res.status(201).json(product);
}));

// Update product (owner only)
router.patch('/:id', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const product = await Product.updateProduct(req.params.id, req.userId!, req.body);
  if (!product) {
    return res.status(404).json({ error: 'Product not found or unauthorized' });
  }
  res.json(product);
}));

// Delete product (owner only)
router.delete('/:id', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const result = await Product.deleteProduct(req.params.id, req.userId!);
  if (!result) {
    return res.status(404).json({ error: 'Product not found or unauthorized' });
  }
  res.json({ success: true });
}));

// My products (authenticated)
router.get('/my/listings', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const products = await Product.getProducts({ seller_id: req.userId! });
  res.json(products);
}));

export default router;
