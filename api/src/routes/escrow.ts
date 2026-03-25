import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import * as Escrow from '../services/escrow';
import { getOrderById, updateOrderStatus } from '../models/order';
import { findUserById } from '../models/user';
import { query } from '../db';

const router = Router();

// Create escrow for order
router.post('/create', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const { orderId } = req.body;
  
  const order = await getOrderById(orderId);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  // Only buyer can create escrow
  if (order.buyer_id !== req.userId) {
    return res.status(403).json({ error: 'Only buyer can initiate escrow' });
  }
  
  if (order.status !== 'PENDING_PAYMENT') {
    return res.status(400).json({ error: 'Order must be in PENDING_PAYMENT status' });
  }
  
  const escrow = await Escrow.createEscrowAccount(orderId);
  
  // Update order with escrow address
  await updateOrderStatus(orderId, 'ESCROW_LOCKED', {
    escrow_address: escrow.address
  });
  
  // Store escrow secret securely (in production, encrypt this!)
  await query(
    `INSERT INTO escrow_secrets (order_id, escrow_secret, created_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (order_id) DO UPDATE SET escrow_secret = $2`,
    [orderId, escrow.secret]
  );
  
  res.json({
    escrow_address: escrow.address,
    amount: order.amount_crypto,
    currency: order.crypto_type,
    message: `Send ${order.amount_crypto} ${order.crypto_type} to the escrow address`
  });
}));

// Lock funds (buyer deposits)
router.post('/lock', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const { orderId, txHash } = req.body;
  
  const order = await getOrderById(orderId);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  if (order.buyer_id !== req.userId) {
    return res.status(403).json({ error: 'Only buyer can lock funds' });
  }
  
  if (!order.escrow_address) {
    return res.status(400).json({ error: 'No escrow address for this order' });
  }
  
  // Update with tx hash
  await query(
    `UPDATE orders SET escrow_tx_hash = $1 WHERE id = $2`,
    [txHash, orderId]
  );
  
  res.json({ success: true, message: 'Funds locked in escrow' });
}));

// Release funds (seller withdraws after delivery)
router.post('/release', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const { orderId } = req.body;
  
  const order = await getOrderById(orderId);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  if (order.seller_id !== req.userId) {
    return res.status(403).json({ error: 'Only seller can release escrow' });
  }
  
  if (order.status !== 'DELIVERED') {
    return res.status(400).json({ error: 'Order must be DELIVERED status' });
  }
  
  // Get escrow secret
  const secretResult = await query(
    `SELECT escrow_secret FROM escrow_secrets WHERE order_id = $1`,
    [orderId]
  );
  
  if (!secretResult.rows[0]) {
    return res.status(400).json({ error: 'Escrow not found' });
  }
  
  const seller = await findUserById(order.seller_id);
  const sellerAddress = seller[`${order.crypto_type.toLowerCase()}_address`] || seller.stellar_address;
  
  if (!sellerAddress) {
    return res.status(400).json({ error: 'Seller has no crypto address set' });
  }
  
  const result = await Escrow.releaseFunds(
    secretResult.rows[0].escrow_secret,
    sellerAddress,
    order.amount_crypto.toString(),
    orderId
  );
  
  if (!result.success) {
    return res.status(500).json({ error: result.error });
  }
  
  await updateOrderStatus(orderId, 'COMPLETED');
  
  res.json({ success: true, txHash: result.txHash });
}));

// Refund funds (on dispute resolution)
router.post('/refund', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const { orderId } = req.body;
  
  const order = await getOrderById(orderId);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  // Only admin or after dispute resolution
  if (order.buyer_id !== req.userId && req.userRole !== 'ADMIN') {
    return res.status(403).json({ error: 'Not authorized' });
  }
  
  if (order.status !== 'DISPUTED' && order.status !== 'REFUNDED') {
    return res.status(400).json({ error: 'Order must be in DISPUTED status' });
  }
  
  // Get escrow secret
  const secretResult = await query(
    `SELECT escrow_secret FROM escrow_secrets WHERE order_id = $1`,
    [orderId]
  );
  
  if (!secretResult.rows[0]) {
    return res.status(400).json({ error: 'Escrow not found' });
  }
  
  const buyer = await findUserById(order.buyer_id);
  const buyerAddress = buyer[`${order.crypto_type.toLowerCase()}_address`] || buyer.stellar_address;
  
  if (!buyerAddress) {
    return res.status(400).json({ error: 'Buyer has no crypto address set' });
  }
  
  const result = await Escrow.refundFunds(
    secretResult.rows[0].escrow_secret,
    buyerAddress,
    order.amount_crypto.toString(),
    orderId
  );
  
  if (!result.success) {
    return res.status(500).json({ error: result.error });
  }
  
  await updateOrderStatus(orderId, 'REFUNDED');
  
  res.json({ success: true, txHash: result.txHash });
}));

// Get escrow status
router.get('/status/:orderId', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const { orderId } = req.params;
  
  const order = await getOrderById(orderId);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  // Check if user is involved
  if (order.buyer_id !== req.userId && order.seller_id !== req.userId && req.userRole !== 'ADMIN') {
    return res.status(403).json({ error: 'Not authorized' });
  }
  
  let balance = '0';
  if (order.escrow_address) {
    const escrowBalance = await Escrow.getEscrowBalance(order.escrow_address);
    balance = escrowBalance.balance;
  }
  
  const transactions = await query(
    `SELECT * FROM escrow_transactions WHERE order_id = $1 ORDER BY created_at DESC`,
    [orderId]
  );
  
  res.json({
    escrow_address: order.escrow_address,
    balance,
    status: order.status,
    transactions: transactions.rows
  });
}));

export default router;
