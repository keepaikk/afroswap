import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticate, AuthRequest } from '../middleware/auth';
import * as Order from '../models/order';
import { query } from '../db';

const router = Router();

// Create order
router.post('/', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const order = await Order.createOrder({
    buyer_id: req.userId!,
    product_id: req.body.product_id,
    quantity: req.body.quantity,
    notes: req.body.notes
  });
  res.status(201).json(order);
}));

// Get my orders (as buyer)
router.get('/buying', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const orders = await Order.getOrdersByUser(req.userId!, 'buyer');
  res.json(orders);
}));

// Get my orders (as seller)
router.get('/selling', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const orders = await Order.getOrdersByUser(req.userId!, 'seller');
  res.json(orders);
}));

// Get single order
router.get('/:id', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const order = await Order.getOrderById(req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  // Only buyer, seller, or admin can view
  if (order.buyer_id !== req.userId && order.seller_id !== req.userId && req.userRole !== 'ADMIN') {
    return res.status(403).json({ error: 'Not authorized to view this order' });
  }
  
  res.json(order);
}));

// Update order status
router.patch('/:id/status', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const { status, escrow_address, escrow_tx_hash, shipping_tracking, shipping_address } = req.body;
  
  const order = await Order.getOrderById(req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  // Validate permissions based on status transition
  const isBuyer = order.buyer_id === req.userId;
  const isSeller = order.seller_id === req.userId;
  const isAdmin = req.userRole === 'ADMIN';
  
  // Validate status transition
  if (!Order.validateStatusTransition(order.status, status)) {
    return res.status(400).json({ 
      error: `Cannot transition from ${order.status} to ${status}` 
    });
  }
  
  // Permission checks for specific transitions
  if (status === 'PENDING_SHIPMENT' && !isSeller && !isAdmin) {
    return res.status(403).json({ error: 'Only seller can mark as ready to ship' });
  }
  
  if (status === 'IN_TRANSIT' && !isSeller && !isAdmin) {
    return res.status(403).json({ error: 'Only seller can mark as shipped' });
  }
  
  if (status === 'DELIVERED' && !isSeller && !isAdmin) {
    return res.status(403).json({ error: 'Only seller can mark as delivered' });
  }
  
  if (status === 'COMPLETED' && !isBuyer && !isAdmin) {
    return res.status(403).json({ error: 'Only buyer can confirm completion' });
  }
  
  const updated = await Order.updateOrderStatus(req.params.id, status, {
    escrow_address,
    escrow_tx_hash,
    shipping_tracking,
    shipping_address
  });
  
  res.json(updated);
}));

// Create dispute
router.post('/:id/dispute', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const { reason, evidence } = req.body;
  
  const order = await Order.getOrderById(req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  if (order.buyer_id !== req.userId && order.seller_id !== req.userId) {
    return res.status(403).json({ error: 'Not authorized to dispute this order' });
  }
  
  if (!['ESCROW_LOCKED', 'PENDING_SHIPMENT', 'IN_TRANSIT', 'DELIVERED'].includes(order.status)) {
    return res.status(400).json({ error: 'Cannot dispute order in current status' });
  }
  
  // Create dispute
  const disputeResult = await query(
    `INSERT INTO disputes (id, order_id, raised_by, reason, evidence)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [require('uuid').v4(), req.params.id, req.userId, reason, JSON.stringify(evidence || [])]
  );
  
  // Update order status
  await Order.updateOrderStatus(req.params.id, 'DISPUTED');
  
  res.status(201).json(disputeResult.rows[0]);
}));

// Get disputes for order
router.get('/:id/disputes', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const result = await query(
    `SELECT d.*, u.name as raised_by_name
     FROM disputes d
     JOIN users u ON d.raised_by = u.id
     WHERE d.order_id = $1
     ORDER BY d.created_at DESC`,
    [req.params.id]
  );
  res.json(result.rows);
}));

export default router;
