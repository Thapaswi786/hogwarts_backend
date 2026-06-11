import express from 'express';
import { sendMessage, getAllMessages, markAsRead, deleteMessage } from '../controllers/contactController.js';
import { verifyToken, verifyAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/', sendMessage);                               // public
router.get('/', verifyToken, verifyAdmin, getAllMessages);   // admin
router.put('/:id/read', verifyToken, verifyAdmin, markAsRead);
router.delete('/:id', verifyToken, verifyAdmin, deleteMessage);

export default router;
