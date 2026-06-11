import express from 'express';
import {
  getMyFees,
  getAllFees,
  createFee,
  updateFee,
  deleteFee,
} from '../controllers/feeController.js';
import { verifyToken, verifyAdmin, verifyStudent } from '../middleware/auth.js';

const router = express.Router();

// Student: get own fees (must be before admin middleware)
router.get('/my-fees', verifyToken, verifyStudent, getMyFees);

// Admin-only routes
router.get('/', verifyToken, verifyAdmin, getAllFees);
router.post('/', verifyToken, verifyAdmin, createFee);
router.put('/:feeId', verifyToken, verifyAdmin, updateFee);
router.delete('/:feeId', verifyToken, verifyAdmin, deleteFee);

export default router;