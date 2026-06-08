import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import { generateToken, validateEmail, validatePassword } from '../utils/tokenUtils.js';

export const register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      confirmPassword,
      role,
      phone,
      registerNumber,
      employeeId,
      department,
      semester,
      subject,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Please fill in all required fields' });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match' });
    }

    if (!['student', 'teacher'].includes(role)) {
      return res.status(400).json({ error: 'Registration is only available for students and teachers' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists with this email' });
    }

    if (role === 'student') {
      if (!registerNumber || !department || !semester) {
        return res.status(400).json({ error: 'Register number, department, and semester are required for students' });
      }
      const existingStudent = await Student.findOne({ registerNumber });
      if (existingStudent) {
        return res.status(409).json({ error: 'Student with this register number already exists' });
      }
    }

    if (role === 'teacher') {
      if (!employeeId || !department || !subject) {
        return res.status(400).json({ error: 'Employee ID, department, and subject are required for teachers' });
      }
      const existingTeacher = await Teacher.findOne({ employeeId });
      if (existingTeacher) {
        return res.status(409).json({ error: 'Teacher with this employee ID already exists' });
      }
    }

    const user = new User({
      name,
      email: email.toLowerCase(),
      password,
      role,
      phone: phone || '',
      status: 'pending',
    });

    await user.save();

    if (role === 'student') {
      await Student.create({
        userId: user._id,
        registerNumber,
        department,
        semester: parseInt(semester, 10),
      });
    } else {
      await Teacher.create({
        userId: user._id,
        employeeId,
        department,
        subject,
      });
    }

    res.status(201).json({
      message: 'Registration successful! Waiting for admin approval.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Please provide email and password' });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (user.status !== 'approved') {
      return res.status(403).json({
        error: `Your account status is ${user.status}. Please wait for admin approval.`,
      });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        profileImage: user.profileImage,
        phone: user.phone,
        address: user.address,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    let additionalData = null;

    if (user.role === 'student') {
      additionalData = await Student.findOne({ userId: user._id });
    } else if (user.role === 'teacher') {
      additionalData = await Teacher.findOne({ userId: user._id });
    }

    res.json({
      user: user.toJSON(),
      additionalData,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const logout = (req, res) => {
  res.json({ message: 'Logged out successfully' });
};

export const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword, confirmPassword } = req.body;

    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ error: 'Please fill in all fields' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'New passwords do not match' });
    }

    if (!validatePassword(newPassword)) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    const user = await User.findById(req.user.id).select('+password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const isPasswordValid = await user.comparePassword(oldPassword);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Old password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
