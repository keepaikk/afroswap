import { query } from '../db';
import { v4 as uuidv4 } from 'uuid';

export interface Product {
  id: string;
  seller_id: string;
  title: string;
  description?: string;
  category?: string;
  price_usd: number;
  price_crypto?: number;
  crypto_type: string;
  images: string[];
  condition: string;
  status: string;
  location?: string;
  views: number;
  created_at: Date;
}

export const createProduct = async (data: {
  seller_id: string;
  title: string;
  description?: string;
  category?: string;
  price_usd: number;
  price_crypto?: number;
  crypto_type?: string;
  images?: string[];
  condition?: string;
  location?: string;
}) => {
  const id = uuidv4();
  
  const result = await query(
    `INSERT INTO products (id, seller_id, title, description, category, price_usd, price_crypto, crypto_type, images, condition, location)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING *`,
    [
      id,
      data.seller_id,
      data.title,
      data.description,
      data.category,
      data.price_usd,
      data.price_crypto,
      data.crypto_type || 'XLM',
      data.images || [],
      data.condition || 'NEW',
      data.location
    ]
  );
  
  return result.rows[0];
};

export const getProducts = async (filters?: {
  seller_id?: string;
  status?: string;
  category?: string;
  min_price?: number;
  max_price?: number;
  limit?: number;
  offset?: number;
}) => {
  let whereClause = 'WHERE 1=1';
  const values: any[] = [];
  let paramCount = 1;
  
  if (filters?.seller_id) {
    whereClause += ` AND seller_id = $${paramCount}`;
    values.push(filters.seller_id);
    paramCount++;
  }
  
  if (filters?.status) {
    whereClause += ` AND status = $${paramCount}`;
    values.push(filters.status);
    paramCount++;
  } else {
    whereClause += ` AND status = 'ACTIVE'`;
  }
  
  if (filters?.category) {
    whereClause += ` AND category = $${paramCount}`;
    values.push(filters.category);
    paramCount++;
  }
  
  if (filters?.min_price) {
    whereClause += ` AND price_usd >= $${paramCount}`;
    values.push(filters.min_price);
    paramCount++;
  }
  
  if (filters?.max_price) {
    whereClause += ` AND price_usd <= $${paramCount}`;
    values.push(filters.max_price);
    paramCount++;
  }
  
  const limit = filters?.limit || 50;
  const offset = filters?.offset || 0;
  
  values.push(limit, offset);
  
  const result = await query(
    `SELECT p.*, u.name as seller_name, u.reputation as seller_reputation
     FROM products p
     JOIN users u ON p.seller_id = u.id
     ${whereClause}
     ORDER BY p.created_at DESC
     LIMIT $${paramCount} OFFSET $${paramCount + 1}`,
    values
  );
  
  return result.rows;
};

export const getProductById = async (id: string) => {
  const result = await query(
    `SELECT p.*, u.name as seller_name, u.reputation as seller_reputation, u.created_at as seller_created_at
     FROM products p
     JOIN users u ON p.seller_id = u.id
     WHERE p.id = $1`,
    [id]
  );
  
  if (result.rows[0]) {
    // Increment views
    await query('UPDATE products SET views = views + 1 WHERE id = $1', [id]);
  }
  
  return result.rows[0];
};

export const updateProduct = async (
  id: string,
  sellerId: string,
  data: Partial<{
    title: string;
    description: string;
    category: string;
    price_usd: number;
    price_crypto: number;
    crypto_type: string;
    images: string[];
    condition: string;
    status: string;
    location: string;
  }>
) => {
  const fields: string[] = [];
  const values: any[] = [];
  let paramCount = 1;
  
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined) {
      fields.push(`${key} = $${paramCount}`);
      values.push(value);
      paramCount++;
    }
  });
  
  if (fields.length === 0) return null;
  
  values.push(id, sellerId);
  
  const result = await query(
    `UPDATE products SET ${fields.join(', ')}
     WHERE id = $${paramCount} AND seller_id = $${paramCount + 1}
     RETURNING *`,
    values
  );
  
  return result.rows[0];
};

export const deleteProduct = async (id: string, sellerId: string) => {
  const result = await query(
    `UPDATE products SET status = 'DELETED' WHERE id = $1 AND seller_id = $2 RETURNING id`,
    [id, sellerId]
  );
  return result.rows[0];
};

export const getProductCategories = async () => {
  const result = await query(
    `SELECT DISTINCT category FROM products WHERE category IS NOT NULL AND status = 'ACTIVE'`
  );
  return result.rows.map(r => r.category);
};
