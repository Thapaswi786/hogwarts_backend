import jwt from 'jsonwebtoken';

export const verifyToken = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

export const verifyAdmin = (req, res, next) => {
  if (req.user?.role === 'admin') return next();
  return res.status(403).json({ error: 'Access denied. Admin role required.' });
};

export const verifyTeacher = (req, res, next) => {
  if (req.user?.role === 'teacher') return next();
  return res.status(403).json({ error: 'Access denied. Teacher role required.' });
};

export const verifyStudent = (req, res, next) => {
  if (req.user?.role === 'student') return next();
  return res.status(403).json({ error: 'Access denied. Student role required.' });
};

export const verifyApproved = (req, res, next) => {
  if (req.user?.status === 'approved') return next();
  return res.status(403).json({ error: 'Your account is not yet approved.' });
};
