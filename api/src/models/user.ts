import { query } from '../db';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: string;
  stellar_address?: string;
  btc_address?: string;
  eth_address?: string;
  sol_address?: string;
  xrp_address?: string;
  reputation: number;
  total_sales: number;
  total_purchases: number;
  is_verified: boolean;
  created_at: Date;
}

export const createUser = async (data: {
  name: string;
  phone: string;
  email?: string;
  password: string;
  role?: string;
}) => {
  const passwordHash = await bcrypt.hash(data.password, 12);
  const id = uuidv4();
  
  const result = await query(
    `INSERT INTO users (id, name, phone, email, password_hash, role)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, name, phone, email, role, reputation, is_verified, created_at`,
    [id, data.name, data.phone, data.email, passwordHash, data.role || 'BUYER']
  );
  
  return result.rows[0];
};

export const findUserByPhone = async (phone: string) => {
  const result = await query('SELECT * FROM users WHERE phone = $1', [phone]);
  return result.rows[0];
};

export const findUserById = async (id: string) => {
  const result = await query('SELECT * FROM users WHERE id = $1', [id]);
  return result.rows[0];
};

export const verifyPassword = async (password: string, hash: string) => {
  return bcrypt.compare(password, hash);
};

export const generateToken = (user: { id: string; role: string }) => {
  return jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET || 'secret',
    { expiresIn: '7d' }
  );
};

export const updateUserProfile = async (
  userId: string,
  data: Partial<{
    name: string;
    email: string;
    stellar_address: string;
    btc_address: string;
    eth_address: string;
    sol_address: string;
    xrp_address: string;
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
  
  values.push(userId);
  const result = await query(
    `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramCount}
     RETURNING id, name, phone, email, role, stellar_address, btc_address, eth_address, sol_address, xrp_address, reputation`,
    values
  );
  
  return result.rows[0];
};

export const incrementUserStat = async (userId: string, field: 'total_sales' | 'total_purchases') => {
  await query(
    `UPDATE users SET ${field} = ${field} + 1 WHERE id = $1`,
    [userId]
  );
};
