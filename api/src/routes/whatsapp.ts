import { Router, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticate, AuthRequest } from '../middleware/auth';
import * as Product from '../models/product';
import * as Order from '../models/order';
import * as User from '../models/user';
import { getOrderById } from '../models/order';
import { query } from '../db';

const router = Router();

// n8n webhook endpoint for WhatsApp messages
router.post('/webhook', asyncHandler(async (req, res) => {
  const { from, message, mediaUrl, orderId } = req.body;
  
  console.log('WhatsApp webhook received:', { from, message: message?.substring(0, 50), orderId });
  
  // Respond immediately to n8n
  res.status(200).json({ received: true });
  
  // Process in background - n8n will relay our response
  processWhatsAppMessage(from, message, mediaUrl, orderId).catch(console.error);
}));

interface WhatsAppMessage {
  command: string;
  args: string[];
}

const parseMessage = (text: string): WhatsAppMessage | null => {
  const normalized = text.trim().toLowerCase();
  
  if (normalized.startsWith('/list')) {
    const args = text.trim().split(/\s+/).slice(1);
    return { command: 'list', args };
  }
  if (normalized.startsWith('/buy')) {
    const args = text.trim().split(/\s+/).slice(1);
    return { command: 'buy', args };
  }
  if (normalized.startsWith('/order')) {
    const args = text.trim().split(/\s+/).slice(1);
    return { command: 'order', args };
  }
  if (normalized.startsWith('/dispute')) {
    const args = text.slice(8).trim().split(/\s+/);
    return { command: 'dispute', args };
  }
  if (normalized.startsWith('/confirm')) {
    return { command: 'confirm', args: [] };
  }
  if (normalized.startsWith('/help')) {
    return { command: 'help', args: [] };
  }
  if (normalized.startsWith('/start')) {
    return { command: 'start', args: [] };
  }
  
  // Check for natural language patterns
  if (normalized.includes('buy') || normalized.includes('purchase')) {
    return { command: 'buy', args: [text] };
  }
  if (normalized.includes('order') || normalized.includes('track')) {
    return { command: 'order', args: [text] };
  }
  if (normalized.includes('dispute') || normalized.includes('problem')) {
    return { command: 'dispute', args: [text] };
  }
  if (normalized.includes('delivery') || normalized.includes('received')) {
    return { command: 'confirm', args: [] };
  }
  
  return { command: 'unknown', args: [text] };
};

const processWhatsAppMessage = async (
  from: string,
  message: string,
  mediaUrl?: string,
  orderId?: string
) => {
  const parsed = parseMessage(message);
  
  let response: string;
  
  switch (parsed?.command) {
    case 'start':
    case 'help':
      response = getHelpMessage();
      break;
      
    case 'list':
      response = await handleListProducts(parsed.args);
      break;
      
    case 'buy':
      response = await handleBuy(parsed.args, from);
      break;
      
    case 'order':
      response = await handleCheckOrder(parsed.args, from);
      break;
      
    case 'dispute':
      response = await handleDispute(parsed.args, from, orderId);
      break;
      
    case 'confirm':
      response = await handleConfirmDelivery(from, orderId);
      break;
      
    default:
      response = `Sorry, I didn't understand that. Type /help for available commands.`;
  }
  
  // Send response via n8n webhook callback
  await sendWhatsAppReply(from, response);
};

const getHelpMessage = () => {
  return `🔥 *AfroSwap Commands*

/list [category] - Browse products
/buy [product_id] - Buy a product
/order [order_id] - Check order status
/dispute [reason] - Raise a dispute
/confirm - Confirm delivery
/help - Show this message

Or just tell me what you need!`;
};

const handleListProducts = async (args: string[]): Promise<string> => {
  const category = args[0];
  const products = await Product.getProducts({
    category,
    limit: 10
  });
  
  if (products.length === 0) {
    return `No products found${category ? ` in ${category}` : ''}. Try /list to see all.`;
  }
  
  let response = `🛒 *AfroSwap Products*${category ? ` (${category})` : ''}\n\n`;
  
  products.forEach((p: any, i: number) => {
    response += `${i + 1}. ${p.title}\n`;
    response += `   $${p.price_usd} USD (${p.price_crypto} ${p.crypto_type})\n`;
    response += `   ID: ${p.id.substring(0, 8)}...\n\n`;
  });
  
  response += `\nTo buy, send /buy [product_id]`;
  return response;
};

const handleBuy = async (args: string[], from: string): Promise<string> => {
  const productId = args[0] || args[1]; // Could be ID or mentioned after "buy"
  
  if (!productId) {
    return `To buy, send: /buy [product_id]\n\nFind product IDs with /list`;
  }
  
  // Find user by phone
  const user = await User.findUserByPhone(from.replace('+', ''));
  if (!user) {
    return `You need to register first. Visit afroswap.rpnmore.com to sign up.`;
  }
  
  const product = await Product.getProductById(productId);
  if (!product) {
    return `Product not found. Check the ID and try again.`;
  }
  
  if (product.status !== 'ACTIVE') {
    return `This product is no longer available.`;
  }
  
  if (product.seller_id === user.id) {
    return `You can't buy your own product!`;
  }
  
  try {
    const order = await Order.createOrder({
      buyer_id: user.id,
      product_id: productId
    });
    
    return `✅ *Order Created!*

Order #: ${order.order_number}
Product: ${product.title}
Amount: $${order.amount_usd} USD (${order.amount_crypto} ${order.crypto_type})

Next steps:
1. Fund escrow: /escrow fund ${order.id}
2. Seller ships: /ship ${order.id} [tracking]`;
  } catch (error: any) {
    return `Error creating order: ${error.message}`;
  }
};

const handleCheckOrder = async (args: string[], from: string): Promise<string> => {
  let orderId = args[0] || args[1];
  
  if (!orderId) {
    // Get user's orders
    const user = await User.findUserByPhone(from.replace('+', ''));
    if (!user) {
      return `Please register first at afroswap.rpnmore.com`;
    }
    
    const orders = await Order.getOrdersByUser(user.id, 'buyer');
    if (orders.length === 0) {
      return `You have no orders yet. Use /list to browse products.`;
    }
    
    let response = `📦 *Your Orders*\n\n`;
    orders.slice(0, 5).forEach((o: any) => {
      response += `${o.order_number}\n`;
      response += `${o.product_title} - ${o.status}\n\n`;
    });
    return response;
  }
  
  const order = await getOrderById(orderId);
  if (!order) {
    return `Order not found. Check the order ID.`;
  }
  
  return formatOrderStatus(order);
};

const formatOrderStatus = (order: any): string => {
  const statusEmoji: Record<string, string> = {
    'PENDING_PAYMENT': '⏳',
    'ESCROW_LOCKED': '🔒',
    'PENDING_SHIPMENT': '📦',
    'IN_TRANSIT': '🚚',
    'DELIVERED': '📍',
    'COMPLETED': '✅',
    'DISPUTED': '⚠️',
    'CANCELLED': '❌',
    'REFUNDED': '💰'
  };
  
  const emoji = statusEmoji[order.status] || '📋';
  
  let response = `${emoji} *Order ${order.order_number}*\n\n`;
  response += `Status: ${order.status.replace(/_/g, ' ')}\n`;
  response += `Product: ${order.product_title}\n`;
  response += `Amount: $${order.amount_usd} USD\n\n`;
  
  if (order.shipping_tracking) {
    response += `Tracking: ${order.shipping_tracking}\n`;
  }
  
  if (order.status === 'PENDING_PAYMENT') {
    response += `\nPay now: /escrow fund ${order.id}`;
  } else if (order.status === 'ESCROW_LOCKED') {
    response += `\nAwaiting seller shipment.`;
  } else if (order.status === 'DELIVERED') {
    response += `\nConfirm delivery: /confirm ${order.id}`;
  }
  
  return response;
};

const handleDispute = async (args: string[], from: string, orderId?: string): Promise<string> => {
  const reason = args.join(' ');
  
  if (!orderId && !args[0]) {
    return `To raise a dispute, send: /dispute [order_id] [reason]`;
  }
  
  if (!orderId) {
    return `Please provide an order ID with your dispute.`;
  }
  
  const user = await User.findUserByPhone(from.replace('+', ''));
  if (!user) {
    return `Please register first.`;
  }
  
  const order = await getOrderById(orderId);
  if (!order) {
    return `Order not found.`;
  }
  
  if (order.buyer_id !== user.id && order.seller_id !== user.id) {
    return `You're not involved in this order.`;
  }
  
  if (!['ESCROW_LOCKED', 'PENDING_SHIPMENT', 'IN_TRANSIT', 'DELIVERED'].includes(order.status)) {
    return `Cannot dispute order in ${order.status} status.`;
  }
  
  try {
    await query(
      `INSERT INTO disputes (id, order_id, raised_by, reason)
       VALUES ($1, $2, $3, $4)`,
      [require('uuid').v4(), orderId, user.id, reason || 'No reason provided']
    );
    
    await Order.updateOrderStatus(orderId, 'DISPUTED');
    
    return `⚠️ *Dispute Raised*

Order: ${order.order_number}
Reason: ${reason || 'No reason provided'}

An admin will review within 24 hours.`;
  } catch (error: any) {
    return `Error raising dispute: ${error.message}`;
  }
};

const handleConfirmDelivery = async (from: string, orderId?: string): Promise<string> => {
  if (!orderId) {
    return `Please provide an order ID: /confirm [order_id]`;
  }
  
  const user = await User.findUserByPhone(from.replace('+', ''));
  if (!user) {
    return `Please register first.`;
  }
  
  const order = await getOrderById(orderId);
  if (!order) {
    return `Order not found.`;
  }
  
  if (order.buyer_id !== user.id) {
    return `Only the buyer can confirm delivery.`;
  }
  
  if (order.status !== 'DELIVERED') {
    return `Order must be DELIVERED status to confirm. Current: ${order.status}`;
  }
  
  await Order.updateOrderStatus(orderId, 'COMPLETED');
  
  return `✅ *Delivery Confirmed!*

Order: ${order.order_number}
Funds released to seller.

Thank you for using AfroSwap!`;
};

const sendWhatsAppReply = async (to: string, message: string) => {
  // Send back to n8n webhook
  const n8nUrl = process.env.N8N_WEBHOOK_URL;
  if (!n8nUrl) {
    console.log('N8N_WEBHOOK_URL not set. Message:', message);
    return;
  }
  
  try {
    await fetch(n8nUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'send',
        to: to,
        message: message
      })
    });
  } catch (error) {
    console.error('Failed to send WhatsApp reply:', error);
  }
};

export default router;
