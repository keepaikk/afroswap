import { Router, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticate, AuthRequest } from '../middleware/auth';
import * as User from '../models/user';

const router = Router();

// Register
router.post('/register', asyncHandler(async (req, res) => {
  const { name, phone, email, password } = req.body;
  
  if (!name || !phone || !password) {
    return res.status(400).json({ error: 'Name, phone and password are required' });
  }
  
  // Check if user exists
  const existing = await User.findUserByPhone(phone);
  if (existing) {
    return res.status(409).json({ error: 'Phone number already registered' });
  }
  
  const user = await User.createUser({ name, phone, email, password });
  const token = User.generateToken(user);
  
  res.status(201).json({ user, token });
}));

// Login
router.post('/login', asyncHandler(async (req, res) => {
  const { phone, password } = req.body;
  
  if (!phone || !password) {
    return res.status(400).json({ error: 'Phone and password are required' });
  }
  
  const user = await User.findUserByPhone(phone);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  const valid = await User.verifyPassword(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  const token = User.generateToken(user);
  
  res.json({
    user: {
      id: user.id,
      name: user.name,
      phone: user.phone,
      email: user.email,
      role: user.role,
      reputation: user.reputation
    },
    token
  });
}));

// Get profile
router.get('/profile', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const user = await User.findUserById(req.userId!);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json({
    id: user.id,
    name: user.name,
    phone: user.phone,
    email: user.email,
    role: user.role,
    stellar_address: user.stellar_address,
    btc_address: user.btc_address,
    eth_address: user.eth_address,
    sol_address: user.sol_address,
    xrp_address: user.xrp_address,
    reputation: user.reputation,
    total_sales: user.total_sales,
    total_purchases: user.total_purchases,
    is_verified: user.is_verified
  });
}));

// Update profile
router.patch('/profile', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const updated = await User.updateUserProfile(req.userId!, req.body);
  res.json(updated);
}));

export default router;
