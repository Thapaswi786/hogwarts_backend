# 🔧 Backend Implementation Guide

Complete step-by-step guide to implement backend controllers, routes, and middleware.

## 📋 Overview

The backend structure is ready. You need to create:
1. **Controllers** (7 files) - Business logic
2. **Routes** (7 files) - API endpoints  
3. **Middleware** (1 file) - Authentication & role checks

**Estimated Time**: 2-3 hours
**Difficulty**: Intermediate

---

## ✅ Prerequisites Check

```bash
cd backend

# Verify packages installed
npm list express mongoose bcryptjs jsonwebtoken

# If missing, install:
npm install express mongoose bcryptjs jsonwebtoken cors dotenv cookie-parser morgan
```

---

## 📝 Step 1: Create Middleware/auth.js

```javascript
// backend/middleware/auth.js

const jwt = require("jsonwebtoken");

// Verify JWT Token
exports.authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Access token required" });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: "Invalid or expired token" });
    }
    req.user = user;
    next();
  });
};

// Check if user has specific role
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Required role: ${roles.join(", ")}`,
      });
    }
    next();
  };
};

// Check if user account is approved
exports.checkApprovalStatus = (req, res, next) => {
  if (req.user.status !== "approved") {
    return res.status(403).json({
      message: "Your account is pending approval. Please wait for admin confirmation.",
    });
  }
  next();
};
```

---

## 📝 Step 2: Create Controllers

### 1. authController.js

```javascript
// backend/controllers/authController.js

const User = require("../models/User");
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

// Generate JWT Token
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || "7d" }
  );
};

// Register User
exports.register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // Check if user exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Determine role from email domain
    let role = "student"; // default
    if (email.includes("admin")) role = "admin";
    if (email.includes("teacher")) role = "teacher";

    // Create user
    user = await User.create({
      name,
      email,
      password,
      phone,
      role,
      status: "pending", // Requires admin approval
    });

    // Create role-specific profile
    if (role === "student") {
      await Student.create({
        userId: user._id,
        registerNumber: `STU${Date.now()}`,
        department: "Computer Science",
        semester: 1,
      });
    } else if (role === "teacher") {
      await Teacher.create({
        userId: user._id,
        employeeId: `EMP${Date.now()}`,
        department: "Computer Science",
        qualification: "B.E",
      });
    }

    res.status(201).json({
      message: "Registration successful. Waiting for admin approval.",
      user: user.toJSON(),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Login User
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    // Find user and select password
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Check password
    const isPasswordValid = await user.matchPassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Check if approved
    if (user.status !== "approved") {
      return res.status(403).json({
        message: "Your account is pending approval",
      });
    }

    // Generate token
    const token = generateToken(user);

    res.json({
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Current User
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({ data: user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Change Password
exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select("+password");

    // Verify old password
    const isValid = await user.matchPassword(oldPassword);
    if (!isValid) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({ message: "Password changed successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
```

### 2. adminController.js

```javascript
// backend/controllers/adminController.js

const User = require("../models/User");
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");

// Get Pending Approvals
exports.getPendingApprovals = async (req, res) => {
  try {
    const pendingUsers = await User.find({ status: "pending" });
    res.json({ data: pendingUsers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Approve User
exports.approveUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { status: "approved" },
      { new: true }
    );

    res.json({ message: "User approved", user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Reject User
exports.rejectUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { status: "rejected" },
      { new: true }
    );

    res.json({ message: "User rejected", user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Dashboard Statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const totalTeachers = await Teacher.countDocuments();
    const totalUsers = await User.countDocuments();
    const pendingApprovals = await User.countDocuments({ status: "pending" });

    const studentsByRole = await User.aggregate([
      { $group: { _id: "$role", count: { $sum: 1 } } },
    ]);

    res.json({
      data: {
        totalStudents,
        totalTeachers,
        totalUsers,
        pendingApprovals,
        studentsByRole,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.json({ data: users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete User
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.userId);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
```

### 3. studentController.js

```javascript
// backend/controllers/studentController.js

const User = require("../models/User");
const Student = require("../models/Student");

// Get All Students (Admin)
exports.getAllStudents = async (req, res) => {
  try {
    const students = await Student.find().populate("userId");
    res.json({ data: students });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Student Profile (Self)
exports.getProfile = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user.id }).populate(
      "userId"
    );

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({ data: student });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Student Profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, address, city, state, pincode } = req.body;

    // Update user info
    await User.findByIdAndUpdate(req.user.id, { name, phone });

    // Update student info
    const student = await Student.findOneAndUpdate(
      { userId: req.user.id },
      { address, city, state, pincode },
      { new: true }
    ).populate("userId");

    res.json({ message: "Profile updated", data: student });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
```

### 4. teacherController.js

```javascript
// backend/controllers/teacherController.js

const User = require("../models/User");
const Teacher = require("../models/Teacher");
const Student = require("../models/Student");

// Get All Teachers (Admin)
exports.getAllTeachers = async (req, res) => {
  try {
    const teachers = await Teacher.find().populate("userId");
    res.json({ data: teachers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Teacher Profile (Self)
exports.getProfile = async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ userId: req.user.id }).populate(
      "userId"
    );

    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    res.json({ data: teacher });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Teacher's Students
exports.getStudents = async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ userId: req.user.id });

    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    const students = await Student.find({
      department: teacher.department,
    }).populate("userId");

    res.json({ data: students });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Teacher Profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, address, city, state, pincode, subjects } = req.body;

    // Update user info
    await User.findByIdAndUpdate(req.user.id, { name, phone });

    // Update teacher info
    const teacher = await Teacher.findOneAndUpdate(
      { userId: req.user.id },
      { address, city, state, pincode, subjects },
      { new: true }
    ).populate("userId");

    res.json({ message: "Profile updated", data: teacher });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
```

### 5. attendanceController.js

```javascript
// backend/controllers/attendanceController.js

const Attendance = require("../models/Attendance");
const Student = require("../models/Student");

// Get All Attendance (Admin/Teacher)
exports.getAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.find()
      .populate("studentId")
      .populate("markedBy");
    res.json({ data: attendance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Student's Attendance
exports.getStudentAttendance = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user.id });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const attendance = await Attendance.find({ studentId: student._id })
      .populate("markedBy")
      .sort({ date: -1 });

    res.json({ data: attendance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mark Attendance
exports.markAttendance = async (req, res) => {
  try {
    const { studentId, subject, date, status, remarks } = req.body;

    const attendance = await Attendance.create({
      studentId,
      subject,
      date,
      status,
      remarks,
      markedBy: req.user.id,
    });

    res.status(201).json({ message: "Attendance marked", data: attendance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Bulk Mark Attendance
exports.bulkMarkAttendance = async (req, res) => {
  try {
    const { records } = req.body;

    const attendanceRecords = records.map((record) => ({
      ...record,
      markedBy: req.user.id,
    }));

    await Attendance.insertMany(attendanceRecords);

    res.status(201).json({
      message: "Attendance marked for multiple students",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
```

### 6. marksController.js

```javascript
// backend/controllers/marksController.js

const Marks = require("../models/Marks");
const Student = require("../models/Student");

// Get All Marks (Admin)
exports.getAllMarks = async (req, res) => {
  try {
    const marks = await Marks.find()
      .populate("studentId")
      .populate("enteredBy");
    res.json({ data: marks });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Student's Marks
exports.getStudentMarks = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user.id });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const marks = await Marks.find({ studentId: student._id })
      .populate("enteredBy")
      .sort({ semester: 1 });

    res.json({ data: marks });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add Marks
exports.addMarks = async (req, res) => {
  try {
    const { studentId, subject, semester, internalMarks, externalMarks } =
      req.body;

    const marks = await Marks.create({
      studentId,
      subject,
      semester,
      internalMarks,
      externalMarks,
      enteredBy: req.user.id,
    });

    res.status(201).json({ message: "Marks added", data: marks });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Marks
exports.updateMarks = async (req, res) => {
  try {
    const { internalMarks, externalMarks } = req.body;

    const marks = await Marks.findByIdAndUpdate(
      req.params.id,
      { internalMarks, externalMarks },
      { new: true }
    );

    res.json({ message: "Marks updated", data: marks });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
```

### 7. noticeController.js

```javascript
// backend/controllers/noticeController.js

const Notice = require("../models/Notice");

// Get All Notices
exports.getAllNotices = async (req, res) => {
  try {
    const notices = await Notice.find()
      .populate("postedBy")
      .sort({ createdAt: -1 });
    res.json({ data: notices });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Notice by ID
exports.getNoticeById = async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id).populate("postedBy");

    if (!notice) {
      return res.status(404).json({ message: "Notice not found" });
    }

    res.json({ data: notice });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create Notice (Admin only)
exports.createNotice = async (req, res) => {
  try {
    const { title, description, priority, category, targetAudience } = req.body;

    const notice = await Notice.create({
      title,
      description,
      priority,
      category,
      targetAudience,
      postedBy: req.user.id,
    });

    res.status(201).json({ message: "Notice created", data: notice });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Notice (Admin only)
exports.updateNotice = async (req, res) => {
  try {
    const notice = await Notice.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    res.json({ message: "Notice updated", data: notice });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Notice (Admin only)
exports.deleteNotice = async (req, res) => {
  try {
    await Notice.findByIdAndDelete(req.params.id);
    res.json({ message: "Notice deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
```

---

## 📝 Step 3: Create Routes

Save each file in `backend/routes/`

### authRoutes.js

```javascript
// backend/routes/authRoutes.js

const express = require("express");
const authController = require("../controllers/authController");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

router.post("/register", authController.register);
router.post("/login", authController.login);
router.get("/me", authenticateToken, authController.getCurrentUser);
router.put("/change-password", authenticateToken, authController.changePassword);

module.exports = router;
```

### adminRoutes.js

```javascript
// backend/routes/adminRoutes.js

const express = require("express");
const adminController = require("../controllers/adminController");
const { authenticateToken, authorize } = require("../middleware/auth");

const router = express.Router();

router.get(
  "/pending-approvals",
  authenticateToken,
  authorize("admin"),
  adminController.getPendingApprovals
);

router.put(
  "/approve/:userId",
  authenticateToken,
  authorize("admin"),
  adminController.approveUser
);

router.put(
  "/reject/:userId",
  authenticateToken,
  authorize("admin"),
  adminController.rejectUser
);

router.get(
  "/dashboard/stats",
  authenticateToken,
  authorize("admin"),
  adminController.getDashboardStats
);

router.get(
  "/users",
  authenticateToken,
  authorize("admin"),
  adminController.getAllUsers
);

router.delete(
  "/users/:userId",
  authenticateToken,
  authorize("admin"),
  adminController.deleteUser
);

module.exports = router;
```

### studentRoutes.js

```javascript
// backend/routes/studentRoutes.js

const express = require("express");
const studentController = require("../controllers/studentController");
const { authenticateToken, authorize } = require("../middleware/auth");

const router = express.Router();

router.get(
  "/",
  authenticateToken,
  authorize("admin"),
  studentController.getAllStudents
);

router.get(
  "/profile/me",
  authenticateToken,
  authorize("student"),
  studentController.getProfile
);

router.put(
  "/profile/me",
  authenticateToken,
  authorize("student"),
  studentController.updateProfile
);

module.exports = router;
```

### teacherRoutes.js

```javascript
// backend/routes/teacherRoutes.js

const express = require("express");
const teacherController = require("../controllers/teacherController");
const { authenticateToken, authorize } = require("../middleware/auth");

const router = express.Router();

router.get(
  "/",
  authenticateToken,
  authorize("admin"),
  teacherController.getAllTeachers
);

router.get(
  "/profile/me",
  authenticateToken,
  authorize("teacher"),
  teacherController.getProfile
);

router.put(
  "/profile/me",
  authenticateToken,
  authorize("teacher"),
  teacherController.updateProfile
);

router.get(
  "/students",
  authenticateToken,
  authorize("teacher"),
  teacherController.getStudents
);

module.exports = router;
```

### attendanceRoutes.js

```javascript
// backend/routes/attendanceRoutes.js

const express = require("express");
const attendanceController = require("../controllers/attendanceController");
const { authenticateToken, authorize } = require("../middleware/auth");

const router = express.Router();

router.get(
  "/",
  authenticateToken,
  authorize("admin", "teacher"),
  attendanceController.getAttendance
);

router.get(
  "/my-attendance",
  authenticateToken,
  authorize("student"),
  attendanceController.getStudentAttendance
);

router.post(
  "/mark",
  authenticateToken,
  authorize("admin", "teacher"),
  attendanceController.markAttendance
);

router.post(
  "/bulk-mark",
  authenticateToken,
  authorize("admin", "teacher"),
  attendanceController.bulkMarkAttendance
);

module.exports = router;
```

### marksRoutes.js

```javascript
// backend/routes/marksRoutes.js

const express = require("express");
const marksController = require("../controllers/marksController");
const { authenticateToken, authorize } = require("../middleware/auth");

const router = express.Router();

router.get(
  "/",
  authenticateToken,
  authorize("admin"),
  marksController.getAllMarks
);

router.get(
  "/my-marks",
  authenticateToken,
  authorize("student"),
  marksController.getStudentMarks
);

router.post(
  "/",
  authenticateToken,
  authorize("admin"),
  marksController.addMarks
);

router.put(
  "/:id",
  authenticateToken,
  authorize("admin"),
  marksController.updateMarks
);

module.exports = router;
```

### noticeRoutes.js

```javascript
// backend/routes/noticeRoutes.js

const express = require("express");
const noticeController = require("../controllers/noticeController");
const { authenticateToken, authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/", authenticateToken, noticeController.getAllNotices);

router.get("/:id", authenticateToken, noticeController.getNoticeById);

router.post(
  "/",
  authenticateToken,
  authorize("admin"),
  noticeController.createNotice
);

router.put(
  "/:id",
  authenticateToken,
  authorize("admin"),
  noticeController.updateNotice
);

router.delete(
  "/:id",
  authenticateToken,
  authorize("admin"),
  noticeController.deleteNotice
);

module.exports = router;
```

---

## ✅ Testing the Backend

### 1. Start Backend
```bash
npm run dev
```

### 2. Test with Postman

Create requests for:

**Register**
```
POST http://localhost:5000/api/auth/register
Body: {
  "name": "Test User",
  "email": "student@hogwarts.edu",
  "password": "password"
}
```

**Login**
```
POST http://localhost:5000/api/auth/login
Body: {
  "email": "admin@hogwarts.edu",
  "password": "password"
}
```

**Get Pending Approvals** (use token from login)
```
GET http://localhost:5000/api/admin/pending-approvals
Headers: Authorization: Bearer <token>
```

---

## 🎉 You're Done with Backend!

Once all files are created:
1. Test all endpoints with Postman
2. Fix any errors (typos, missing imports)
3. Proceed to frontend authentication integration

---

**Next**: Connect frontend to backend using AuthContext and API utilities!
