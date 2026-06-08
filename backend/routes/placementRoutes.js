import express from 'express';
import {
  getAllPlacements,
  createPlacement,
  updatePlacement,
  deletePlacement,
} from '../controllers/placementController.js';
import { verifyToken, verifyAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken, verifyAdmin);

router.get('/', getAllPlacements);
router.post('/', createPlacement);
router.put('/:placementId', updatePlacement);
router.delete('/:placementId', deletePlacement);

export default router;