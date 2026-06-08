import express from 'express';
import {
  getAllNotices,
  getNoticeById,
  createNotice,
  updateNotice,
  deleteNotice
} from '../controllers/noticeController.js';
import { verifyToken, verifyAdmin } from '../middleware/auth.js';

const router = express.Router();

// Public routes (anyone can view)
router.get('/', verifyToken, getAllNotices);
router.get('/:id', verifyToken, getNoticeById);

// Admin only routes
router.post('/', verifyToken, verifyAdmin, createNotice);
router.put('/:id', verifyToken, verifyAdmin, updateNotice);
router.delete('/:id', verifyToken, verifyAdmin, deleteNotice);

export default router;
