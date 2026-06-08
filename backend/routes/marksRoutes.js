import express from 'express';
import {
  getMarks,
  getMyMarks,
  addMarks,
  updateMarks,
  bulkAddMarks,
  deleteMarks
} from '../controllers/marksController.js';
import { verifyToken, verifyStudent, verifyAdmin } from '../middleware/auth.js';

const router = express.Router();

// Specific routes BEFORE wildcard /:id
router.get('/my-marks', verifyToken, verifyStudent, getMyMarks);

// Admin or Teacher can view all marks
router.get('/', verifyToken, (req, res, next) => {
  if (req.user.role === 'admin' || req.user.role === 'teacher') return next();
  return res.status(403).json({ error: 'Access denied' });
}, getMarks);

// Add marks (Admin or Teacher) — upsert handled in controller
router.post('/', verifyToken, (req, res, next) => {
  if (req.user.role === 'admin' || req.user.role === 'teacher') return next();
  return res.status(403).json({ error: 'Access denied' });
}, addMarks);

// Bulk add marks (Admin or Teacher)
router.post('/bulk-add', verifyToken, (req, res, next) => {
  if (req.user.role === 'admin' || req.user.role === 'teacher') return next();
  return res.status(403).json({ error: 'Access denied' });
}, bulkAddMarks);

// Update marks (Admin or Teacher)
router.put('/:id', verifyToken, (req, res, next) => {
  if (req.user.role === 'admin' || req.user.role === 'teacher') return next();
  return res.status(403).json({ error: 'Access denied' });
}, updateMarks);

// Delete marks (Admin only)
router.delete('/:id', verifyToken, verifyAdmin, deleteMarks);

export default router;
