import { query, getClient } from '../db';
import { v4 as uuidv4 } from 'uuid';
import { incrementUserStat } from './user';

export type OrderStatus = 
  | 'PENDING_PAYMENT'
  | 'ESCROW_LOCKED'
  | 'PENDING_SHIPMENT'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'DISPUTED'
  | 'CANCELLED'
  | 'REFUNDED';

export interface Order {
  id: string;
  order_number: string;
  buyer_id: string;
  seller_id: string;
  product_id: string;
  amount_usd: number;
  amount_crypto: number;
  crypto_type: string;
  quantity: number;
  status: OrderStatus;
  escrow_address?: string;
  escrow_tx_hash?: string;
  shipping_address?: string;
  shipping_tracking?: string;
  notes?: string;
  created_at: Date;
  updated_at: Date;
  completed_at?: Date;
}

const generateOrderNumber = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `AFS-${timestamp}-${random}`;
};

export const createOrder = async (data: {
  buyer_id: string;
  product_id: string;
  quantity?: number;
  notes?: string;
}) => {
  const client = await getClient();
  
  try {
    await client.query('BEGIN');
    
    // Get product details
    const productResult = await client.query(
      `SELECT * FROM products WHERE id = $1 AND status = 'ACTIVE' FOR UPDATE`,
      [data.product_id]
    );
    
    if (productResult.rows.length === 0) {
      throw new Error('Product not found or not available');
    }
    
    const product = productResult.rows[0];
    
    // Check buyer is not seller
    if (product.seller_id === data.buyer_id) {
      throw new Error('Cannot buy your own product');
    }
    
    const id = uuidv4();
    const orderNumber = generateOrderNumber();
    
    const result = await client.query(
      `INSERT INTO orders (id, order_number, buyer_id, seller_id, product_id, amount_usd, amount_crypto, crypto_type, quantity, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        id,
        orderNumber,
        data.buyer_id,
        product.seller_id,
        data.product_id,
        product.price_usd * (data.quantity || 1),
        product.price_crypto * (data.quantity || 1),
        product.crypto_type,
        data.quantity || 1,
        data.notes
      ]
    );
    
    // Update product status to SOLD
    await client.query(
      `UPDATE products SET status = 'SOLD' WHERE id = $1`,
      [data.product_id]
    );
    
    await client.query('COMMIT');
    return result.rows[0];
    
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const getOrderById = async (id: string) => {
  const result = await query(
    `SELECT o.*, 
            p.title as product_title, p.images as product_images,
            b.name as buyer_name, b.phone as buyer_phone,
            s.name as seller_name, s.phone as seller_phone
     FROM orders o
     JOIN products p ON o.product_id = p.id
     JOIN users b ON o.buyer_id = b.id
     JOIN users s ON o.seller_id = s.id
     WHERE o.id = $1`,
    [id]
  );
  return result.rows[0];
};

export const getOrdersByUser = async (userId: string, role: 'buyer' | 'seller') => {
  const column = role === 'buyer' ? 'buyer_id' : 'seller_id';
  const result = await query(
    `SELECT o.*, 
            p.title as product_title, p.images as product_images,
            b.name as buyer_name, b.phone as buyer_phone,
            s.name as seller_name, s.phone as seller_phone
     FROM orders o
     JOIN products p ON o.product_id = p.id
     JOIN users b ON o.buyer_id = b.id
     JOIN users s ON o.seller_id = s.id
     WHERE o.${column} = $1
     ORDER BY o.created_at DESC`,
    [userId]
  );
  return result.rows;
};

export const updateOrderStatus = async (
  orderId: string,
  newStatus: OrderStatus,
  additionalData?: { escrow_address?: string; escrow_tx_hash?: string; shipping_tracking?: string; shipping_address?: string }
) => {
  const fields = ['status = $1'];
  const values: any[] = [newStatus];
  let paramCount = 2;
  
  if (additionalData?.escrow_address) {
    fields.push(`escrow_address = $${paramCount}`);
    values.push(additionalData.escrow_address);
    paramCount++;
  }
  
  if (additionalData?.escrow_tx_hash) {
    fields.push(`escrow_tx_hash = $${paramCount}`);
    values.push(additionalData.escrow_tx_hash);
    paramCount++;
  }
  
  if (additionalData?.shipping_tracking) {
    fields.push(`shipping_tracking = $${paramCount}`);
    values.push(additionalData.shipping_tracking);
    paramCount++;
  }
  
  if (additionalData?.shipping_address) {
    fields.push(`shipping_address = $${paramCount}`);
    values.push(additionalData.shipping_address);
    paramCount++;
  }
  
  if (newStatus === 'COMPLETED') {
    fields.push(`completed_at = CURRENT_TIMESTAMP`);
  }
  
  values.push(orderId);
  
  const result = await query(
    `UPDATE orders SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
    values
  );
  
  // Update user stats on completion
  if (newStatus === 'COMPLETED' && result.rows[0]) {
    await incrementUserStat(result.rows[0].buyer_id, 'total_purchases');
    await incrementUserStat(result.rows[0].seller_id, 'total_sales');
  }
  
  return result.rows[0];
};

export const validateStatusTransition = (current: OrderStatus, next: OrderStatus): boolean => {
  const validTransitions: Record<OrderStatus, OrderStatus[]> = {
    'PENDING_PAYMENT': ['ESCROW_LOCKED', 'CANCELLED'],
    'ESCROW_LOCKED': ['PENDING_SHIPMENT', 'DISPUTED', 'REFUNDED'],
    'PENDING_SHIPMENT': ['IN_TRANSIT', 'DISPUTED'],
    'IN_TRANSIT': ['DELIVERED', 'DISPUTED'],
    'DELIVERED': ['COMPLETED', 'DISPUTED'],
    'COMPLETED': [],
    'DISPUTED': ['COMPLETED', 'REFUNDED', 'PENDING_SHIPMENT'],
    'CANCELLED': ['REFUNDED'],
    'REFUNDED': []
  };
  
  return validTransitions[current]?.includes(next) || false;
};
