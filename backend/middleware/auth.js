import jwt from 'jsonwebtoken';

export const verifyToken = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

export const verifyAdmin = (req, res, next) => {
  if (!req.user) return verifyToken(req, res, () => checkRole('admin', req, res, next));
  return checkRole('admin', req, res, next);
};

export const verifyTeacher = (req, res, next) => {
  if (!req.user) return verifyToken(req, res, () => checkRole('teacher', req, res, next));
  return checkRole('teacher', req, res, next);
};

export const verifyStudent = (req, res, next) => {
  if (!req.user) return verifyToken(req, res, () => checkRole('student', req, res, next));
  return checkRole('student', req, res, next);
};

export const verifyApproved = (req, res, next) => {
  if (!req.user) return verifyToken(req, res, () => checkApproved(req, res, next));
  return checkApproved(req, res, next);
};

function checkRole(role, req, res, next) {
  if (req.user?.role === role) return next();
  return res.status(403).json({ error: `Access denied. ${role} role required.` });
}

function checkApproved(req, res, next) {
  if (req.user?.status === 'approved') return next();
  return res.status(403).json({ error: 'Your account is not yet approved.' });
}
