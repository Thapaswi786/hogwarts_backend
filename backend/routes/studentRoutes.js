import express from 'express';
import {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  getMyProfile,
  updateMyProfile
} from '../controllers/studentController.js';
import { verifyToken, verifyAdmin, verifyStudent } from '../middleware/auth.js';

const router = express.Router();

// Specific routes BEFORE wildcard /:id
router.get('/profile/me', verifyToken, verifyStudent, getMyProfile);
router.put('/profile/me', verifyToken, verifyStudent, updateMyProfile);

// Admin + Teacher can list students
router.get('/', verifyToken, (req, res, next) => {
  if (req.user.role === 'admin' || req.user.role === 'teacher') return next();
  return res.status(403).json({ error: 'Access denied' });
}, getAllStudents);

router.get('/:id', verifyToken, verifyAdmin, getStudentById);
router.post('/', verifyToken, verifyAdmin, createStudent);
router.put('/:id', verifyToken, verifyAdmin, updateStudent);
router.delete('/:id', verifyToken, verifyAdmin, deleteStudent);

export default router;
