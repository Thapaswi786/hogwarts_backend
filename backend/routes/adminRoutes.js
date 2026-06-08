import express from 'express';
import {
  getPendingApprovals,
  approveUser,
  rejectUser,
  getDashboardStats,
  getAllUsers,
  updateUser,
  deleteUser
} from '../controllers/adminController.js';
import { verifyToken, verifyAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken, verifyAdmin);

router.get('/pending-approvals', getPendingApprovals);
router.put('/approve/:userId', approveUser);
router.put('/reject/:userId', rejectUser);
router.get('/dashboard/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:userId', updateUser);
router.delete('/users/:userId', deleteUser);

export default router;
