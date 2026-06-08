import Student from '../models/Student.js';
import User from '../models/User.js';

// Get all students
export const getAllStudents = async (req, res) => {
  try {
    const { department, semester, search } = req.query;
    
    let filter = {};
    
    if (department) filter.department = department;
    if (semester) filter.semester = parseInt(semester);
    
    let students = await Student.find(filter).populate('userId');
    
    if (search) {
      students = students.filter(s => 
        s.userId.name.toLowerCase().includes(search.toLowerCase()) ||
        s.userId.email.toLowerCase().includes(search.toLowerCase()) ||
        s.registerNumber.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get student by ID
export const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate('userId');
    
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    
    res.json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create student (admin creates user + profile together)
export const createStudent = async (req, res) => {
  try {
    const { name, email, password, phone, registerNumber, department, semester } = req.body;

    if (!name || !email || !password || !registerNumber || !department || !semester) {
      return res.status(400).json({ error: 'Name, email, password, register number, department and semester are required' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) return res.status(409).json({ error: 'Email already in use' });

    const existingStudent = await Student.findOne({ registerNumber });
    if (existingStudent) return res.status(409).json({ error: 'Register number already exists' });

    const user = await User.create({
      name, email: email.toLowerCase(),
      password, role: 'student',
      status: 'approved', phone: phone || ''
    });

    const student = await Student.create({
      userId: user._id, registerNumber, department, semester: parseInt(semester)
    });

    const populated = await Student.findById(student._id).populate('userId');
    res.status(201).json({ message: 'Student created successfully', student: populated });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update student
export const updateStudent = async (req, res) => {
  try {
    const { registerNumber, department, semester, dateOfBirth, gender, fatherName, motherName, bloodGroup } = req.body;

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      {
        registerNumber,
        department,
        semester,
        dateOfBirth,
        gender,
        fatherName,
        motherName,
        bloodGroup
      },
      { new: true, runValidators: true }
    ).populate('userId');

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json({
      message: 'Student updated successfully',
      student
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete student
export const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Also delete the associated user
    await User.findByIdAndDelete(student.userId);

    res.json({
      message: 'Student deleted successfully',
      student
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get student profile (own profile)
export const getMyProfile = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user.id }).populate('userId');

    if (!student) {
      return res.status(404).json({ error: 'Student profile not found' });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update my profile
export const updateMyProfile = async (req, res) => {
  try {
    const { phone, address, dateOfBirth, gender, fatherName, motherName, bloodGroup } = req.body;

    const student = await Student.findOneAndUpdate(
      { userId: req.user.id },
      {
        dateOfBirth,
        gender,
        fatherName,
        motherName,
        bloodGroup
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
      student
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
