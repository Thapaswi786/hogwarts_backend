import express from 'express';
import {
  getAllTeachers,
  getTeacherById,
  createTeacher,
  updateTeacher,
  deleteTeacher,
  getMyProfile,
  updateMyProfile
} from '../controllers/teacherController.js';
import { verifyToken, verifyAdmin, verifyTeacher } from '../middleware/auth.js';

const router = express.Router();

// Specific routes BEFORE wildcard /:id
router.get('/profile/me', verifyToken, verifyTeacher, getMyProfile);
router.put('/profile/me', verifyToken, verifyTeacher, updateMyProfile);

router.get('/', verifyToken, verifyAdmin, getAllTeachers);
router.get('/:id', verifyToken, verifyAdmin, getTeacherById);
router.post('/', verifyToken, verifyAdmin, createTeacher);
router.put('/:id', verifyToken, verifyAdmin, updateTeacher);
router.delete('/:id', verifyToken, verifyAdmin, deleteTeacher);

export default router;
