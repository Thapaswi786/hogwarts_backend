import express from 'express';
import {
  getAttendance,
  getMyAttendance,
  markAttendance,
  bulkMarkAttendance
} from '../controllers/attendanceController.js';
import { verifyToken, verifyTeacher, verifyStudent, verifyAdmin } from '../middleware/auth.js';

const router = express.Router();

// Admin and Teacher can view all attendance
router.get('/', verifyToken, (req, res, next) => {
  if (req.user.role === 'admin' || req.user.role === 'teacher') {
    next();
  } else {
    return res.status(403).json({ error: 'Access denied' });
  }
}, getAttendance);

// Student can view their attendance
router.get('/my-attendance', verifyToken, verifyStudent, getMyAttendance);

// Mark attendance
router.post('/mark', verifyToken, (req, res, next) => {
  if (req.user.role === 'teacher' || req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ error: 'Access denied' });
  }
}, markAttendance);

router.post('/bulk-mark', verifyToken, (req, res, next) => {
  if (req.user.role === 'teacher' || req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ error: 'Access denied' });
  }
}, bulkMarkAttendance);

export default router;
