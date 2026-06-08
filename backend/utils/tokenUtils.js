import jwt from 'jsonwebtoken';

export const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role,
      status: user.status,
      name: user.name,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

export const validateEmail = (email) => {
  return typeof email === 'string' && email.includes('@') && email.includes('.');
};

export const validatePassword = (password) => {
  return password && password.length >= 6;
};
