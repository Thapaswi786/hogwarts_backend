import express from 'express';
import {
  getAllFees,
  createFee,
  updateFee,
  deleteFee,
} from '../controllers/feeController.js';
import { verifyToken, verifyAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken, verifyAdmin);

router.get('/', getAllFees);
router.post('/', createFee);
router.put('/:feeId', updateFee);
router.delete('/:feeId', deleteFee);

export default router;