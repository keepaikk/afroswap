import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import * as User from '../models/user';

const router = Router();

// Get user by ID (public profile)
router.get('/:id', asyncHandler(async (req, res) => {
  const user = await User.findUserById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json({
    id: user.id,
    name: user.name,
    reputation: user.reputation,
    total_sales: user.total_sales,
    is_verified: user.is_verified,
    created_at: user.created_at
  });
}));

// Update user (admin only)
router.patch('/:id', authenticate, authorize('ADMIN'), asyncHandler(async (req: AuthRequest, res) => {
  const updated = await User.updateUserProfile(req.params.id, req.body);
  res.json(updated);
}));

export default router;
