# College Management System - Complete Setup Guide

## 🎓 Project Overview

A comprehensive full-stack College Management System built with modern technologies:
- **Frontend**: React.js with JWT authentication
- **Backend**: Node.js + Express.js
- **Database**: MongoDB
- **Authentication**: JWT (JSON Web Tokens)
- **Styling**: Modern CSS with Glassmorphism effects

## 🚀 Quick Start

### Prerequisites
- Node.js 20.x or higher
- MongoDB (local or Atlas)
- npm or yarn package manager
- Git (optional)

### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Configure environment variables
nano .env
# Update with your MongoDB URI and JWT secret

# Start the backend server
npm run dev  # Development mode
# or
npm start    # Production mode
```

**Backend will run on:** `http://localhost:5000`

### Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create .env.local file
cp .env.example .env.local

# Configure API URL
nano .env.local
# Ensure REACT_APP_API_URL=http://localhost:5000/api

# Start the development server
npm start
```

**Frontend will run on:** `http://localhost:3000`

## 📋 Default Login Credentials

> ⚠️ **IMPORTANT**: Change these credentials in production!

```
Admin:
  Email: admin@hogwarts.edu
  Password: password

Teacher:
  Email: teacher@hogwarts.edu
  Password: password

Student:
  Email: student@hogwarts.edu
  Password: password
```

## 🏗️ Architecture

### Backend Structure

```
backend/
├── models/
│   ├── User.js           # User schema (base for all roles)
│   ├── Student.js        # Student-specific data
│   ├── Teacher.js        # Teacher-specific data
│   ├── Notice.js         # Announcements
│   ├── Attendance.js     # Attendance records
│   └── Marks.js          # Student marks
├── controllers/
│   ├── authController.js       # Authentication logic
│   ├── studentController.js    # Student operations
│   ├── teacherController.js    # Teacher operations
│   ├── adminController.js      # Admin operations
│   ├── noticeController.js     # Notice management
│   ├── attendanceController.js # Attendance management
│   └── marksController.js      # Marks management
├── routes/
│   ├── authRoutes.js
│   ├── studentRoutes.js
│   ├── teacherRoutes.js
│   ├── adminRoutes.js
│   ├── noticeRoutes.js
│   ├── attendanceRoutes.js
│   └── marksRoutes.js
├── middleware/
│   └── auth.js           # JWT verification & role checks
├── server.js             # Main application file
└── .env.example          # Environment variables template
```

### Frontend Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx           # Navigation bar
│   │   ├── Footer.jsx           # Footer component
│   │   ├── ProtectedRoute.jsx   # Route protection
│   │   └── PageTitle.jsx        # Page title component
│   ├── context/
│   │   └── AuthContext.jsx      # Global auth state
│   ├── utils/
│   │   └── api.js               # API client & endpoints
│   ├── Dashboard/
│   │   ├── AdminDashboard.jsx   # Admin panel
│   │   ├── StudentDashboard.jsx # Student panel
│   │   └── TeacherDashboard.jsx # Teacher panel
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── About.jsx
│   │   ├── Courses.jsx
│   │   ├── Admission.jsx
│   │   ├── Contact.jsx
│   │   ├── Login.jsx
│   │   ├── ForgotPassword.jsx
│   │   └── ... other pages
│   ├── assets/
│   │   ├── css/
│   │   │   ├── Theme.css                    # Global theme
│   │   │   ├── Login.css                    # Login page styles
│   │   │   ├── AdminDashboard.css          # Admin styles
│   │   │   ├── StudentDashboardcss.css     # Student styles
│   │   │   ├── TeacherDashboardcss.css     # Teacher styles
│   │   │   └── Navbar.css                  # Navbar styles
│   │   └── image/
│   │       └── logo.png
│   ├── Routers/
│   │   └── AppRouters.jsx       # Main routing logic
│   ├── App.js
│   └── index.js
├── public/
├── package.json
└── .env.example
```

## 🔐 Authentication Flow

1. **User Registration**
   - User submits name, email, password
   - Role is auto-detected from email domain
   - User status is set to "pending"
   - User account is created but not yet active

2. **Admin Approval**
   - Admin reviews pending users
   - Admin approves or rejects the user
   - User status changes to "approved" or "rejected"

3. **Login**
   - User enters credentials
   - System verifies email and password
   - JWT token is generated if credentials are valid
   - Token is stored in localStorage
   - User is redirected to their dashboard

4. **Protected Routes**
   - JWT token is verified for each protected route
   - User role is checked for role-based access
   - User status is verified (must be approved)
   - User is redirected to appropriate dashboard

## 📊 Role-Based Access Control

### Admin
- View all students and teachers
- Manage user approvals
- Create/edit/delete notices
- View dashboard statistics
- Bulk operations on users

### Teacher
- View student list
- Mark student attendance
- Enter and manage student marks
- View notices
- Manage own profile

### Student
- View own profile
- Check personal attendance
- View marks
- View notices
- Update own profile

## 🔗 API Endpoints

### Authentication
```
POST   /api/auth/register           - Register new user
POST   /api/auth/login              - Login user
GET    /api/auth/me                 - Get current user profile
POST   /api/auth/logout             - Logout user
PUT    /api/auth/change-password    - Change password
```

### Students (Admin)
```
GET    /api/students                - Get all students
GET    /api/students/:id            - Get student by ID
POST   /api/students                - Create student
PUT    /api/students/:id            - Update student
DELETE /api/students/:id            - Delete student
```

### Students (Self)
```
GET    /api/students/profile/me     - Get my profile
PUT    /api/students/profile/me     - Update my profile
```

### Teachers (Admin)
```
GET    /api/teachers                - Get all teachers
POST   /api/teachers                - Create teacher
PUT    /api/teachers/:id            - Update teacher
DELETE /api/teachers/:id            - Delete teacher
```

### Teachers (Self)
```
GET    /api/teachers/profile/me     - Get my profile
PUT    /api/teachers/profile/me     - Update my profile
```

### Admin Operations
```
GET    /api/admin/pending-approvals - Get pending approvals
PUT    /api/admin/approve/:userId   - Approve user
PUT    /api/admin/reject/:userId    - Reject user
GET    /api/admin/dashboard/stats   - Get dashboard stats
GET    /api/admin/users             - Get all users
DELETE /api/admin/users/:userId     - Delete user
```

### Notices
```
GET    /api/notices                 - Get all notices
GET    /api/notices/:id             - Get notice by ID
POST   /api/notices                 - Create notice (Admin)
PUT    /api/notices/:id             - Update notice (Admin)
DELETE /api/notices/:id             - Delete notice (Admin)
```

### Attendance
```
GET    /api/attendance              - Get attendance (Admin/Teacher)
GET    /api/attendance/my-attendance - Get my attendance (Student)
POST   /api/attendance/mark         - Mark attendance
POST   /api/attendance/bulk-mark    - Bulk mark attendance
```

### Marks
```
GET    /api/marks                   - Get all marks (Admin)
GET    /api/marks/my-marks          - Get my marks (Student)
POST   /api/marks                   - Add marks (Admin)
PUT    /api/marks/:id               - Update marks (Admin)
POST   /api/marks/bulk-add          - Bulk add marks (Admin)
DELETE /api/marks/:id               - Delete marks (Admin)
```

## 🎨 Color Scheme & Design

### Primary Colors
- **Navy Blue**: `#0A2342` - Main brand color
- **Gold**: `#D4AF37` - Accent color
- **Light Gray**: `#F5F7FA` - Background

### Design Features
- Modern Glassmorphism effects
- Responsive grid layouts
- Smooth animations and transitions
- Dark gradient backgrounds
- Interactive hover effects
- Professional color scheme

## 🚀 Production Deployment

### Backend Deployment (Heroku/Railway/Render)

1. Create accounts on hosting platform
2. Connect your GitHub repository
3. Set environment variables in platform dashboard
4. Deploy!

### Frontend Deployment (Vercel/Netlify)

1. Connect GitHub repository
2. Set build command: `npm run build`
3. Set publish directory: `build`
4. Add environment variable: `REACT_APP_API_URL=<your-backend-url>`
5. Deploy!

### Environment Variables

**Backend (.env)**
```
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/college_db
JWT_SECRET=your_super_secure_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=production
ADMIN_EMAIL=admin@hogwarts.edu
```

**Frontend (.env.local)**
```
REACT_APP_API_URL=https://your-backend-api.com/api
```

## 🧪 Testing

### Manual Testing Checklist

- [ ] Register as new student
- [ ] Register as new teacher
- [ ] Login as admin and approve users
- [ ] Login as student and view dashboard
- [ ] Login as teacher and view students
- [ ] Mark attendance as teacher
- [ ] Enter marks as admin
- [ ] View notices as student
- [ ] Change password functionality
- [ ] Responsive design on mobile

## 📱 Responsive Breakpoints

- **Desktop**: 1024px and above
- **Tablet**: 768px to 1023px
- **Mobile**: Below 768px

## 🆘 Troubleshooting

### Backend won't start
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### MongoDB connection error
- Verify MongoDB is running
- Check connection string in .env
- Ensure firewall allows connection

### Frontend API errors
- Verify backend is running
- Check REACT_APP_API_URL in .env.local
- Verify JWT token in localStorage

### Port already in use
```bash
# Find process using port
lsof -i :5000  # Mac/Linux
netstat -ano | findstr :5000  # Windows

# Kill the process
kill -9 <PID>
```

## 📚 Technologies Used

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose ODM
- JWT Authentication
- bcryptjs (Password hashing)
- dotenv (Environment variables)
- CORS

### Frontend
- React 19
- React Router v7
- Axios (HTTP client)
- React Toastify (Notifications)
- Recharts (Data visualization)
- Framer Motion (Animations)
- CSS3 (Glassmorphism effects)

## 🔄 Development Workflow

1. **Create a branch** for your feature
2. **Make changes** and test locally
3. **Commit with meaningful messages**
4. **Push to GitHub**
5. **Create a Pull Request**
6. **Merge to main** after review

## 📝 License

MIT License - Feel free to use this project for educational purposes.

## 👥 Contributors

- Project created for Hogwarts University

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the API documentation
3. Check MongoDB documentation
4. Review React documentation

## 🎯 Future Enhancements

- [ ] Email notifications
- [ ] SMS alerts
- [ ] File uploads (documents, assignments)
- [ ] Online classes integration
- [ ] Exam scheduling system
- [ ] Fee management
- [ ] Time table management
- [ ] Library management
- [ ] Hostel management
- [ ] Mobile app (React Native)

---

**Version**: 1.0.0  
**Last Updated**: 2024  
**Status**: Production Ready ✅
