import Teacher from '../models/Teacher.js';
import User from '../models/User.js';

// Get all teachers
export const getAllTeachers = async (req, res) => {
  try {
    const { department, search } = req.query;
    
    let filter = {};
    
    if (department) filter.department = department;
    
    let teachers = await Teacher.find(filter).populate('userId');
    
    if (search) {
      teachers = teachers.filter(t => 
        t.userId.name.toLowerCase().includes(search.toLowerCase()) ||
        t.userId.email.toLowerCase().includes(search.toLowerCase()) ||
        t.employeeId.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get teacher by ID
export const getTeacherById = async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id).populate('userId');
    
    if (!teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }
    
    res.json(teacher);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create teacher (admin creates user + profile together)
export const createTeacher = async (req, res) => {
  try {
    const { name, email, password, phone, employeeId, department, subject, qualification, experience } = req.body;

    if (!name || !email || !password || !employeeId || !department || !subject) {
      return res.status(400).json({ error: 'Name, email, password, employee ID, department and subject are required' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) return res.status(409).json({ error: 'Email already in use' });

    const existingTeacher = await Teacher.findOne({ employeeId });
    if (existingTeacher) return res.status(409).json({ error: 'Employee ID already exists' });

    const user = await User.create({
      name, email: email.toLowerCase(),
      password, role: 'teacher',
      status: 'approved', phone: phone || ''
    });

    const teacher = await Teacher.create({
      userId: user._id, employeeId, department, subject,
      qualification: qualification || '', experience: parseInt(experience) || 0
    });

    const populated = await Teacher.findById(teacher._id).populate('userId');
    res.status(201).json({ message: 'Teacher created successfully', teacher: populated });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update teacher
export const updateTeacher = async (req, res) => {
  try {
    const { employeeId, department, subject, qualification, experience, dateOfBirth, gender, specialization } = req.body;

    const teacher = await Teacher.findByIdAndUpdate(
      req.params.id,
      {
        employeeId,
        department,
        subject,
        qualification,
        experience,
        dateOfBirth,
        gender,
        specialization
      },
      { new: true, runValidators: true }
    ).populate('userId');

    if (!teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    res.json({
      message: 'Teacher updated successfully',
      teacher
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete teacher
export const deleteTeacher = async (req, res) => {
  try {
    const teacher = await Teacher.findByIdAndDelete(req.params.id);

    if (!teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    // Also delete the associated user
    await User.findByIdAndDelete(teacher.userId);

    res.json({
      message: 'Teacher deleted successfully',
      teacher
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get teacher profile (own profile)
export const getMyProfile = async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ userId: req.user.id }).populate('userId');

    if (!teacher) {
      return res.status(404).json({ error: 'Teacher profile not found' });
    }

    res.json(teacher);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update my profile
export const updateMyProfile = async (req, res) => {
  try {
    const { phone, address, dateOfBirth, gender, qualification, experience, specialization } = req.body;

    const teacher = await Teacher.findOneAndUpdate(
      { userId: req.user.id },
      {
        dateOfBirth,
        gender,
        qualification,
        experience,
        specialization
      },
      { new: true, runValidators: true }
    ).populate('userId');

    // Update user phone and address
    if (phone || address) {
      await User.findByIdAndUpdate(
        req.user.id,
        { phone, address },
        { new: true }
      );
    }

    res.json({
      message: 'Profile updated successfully',
      teacher
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
