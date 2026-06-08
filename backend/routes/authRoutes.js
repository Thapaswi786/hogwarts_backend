import express from 'express';
import {
  register,
  login,
  getCurrentUser,
  logout,
  changePassword
} from '../controllers/authController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', verifyToken, getCurrentUser);
router.post('/logout', verifyToken, logout);
router.put('/change-password', verifyToken, changePassword);

export default router;
