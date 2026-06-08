# Backend Documentation

This is the backend API for the College Management System.

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the backend directory:

```bash
cp .env.example .env
```

Update the `.env` file with your MongoDB connection string and JWT secret:

```
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/college_db
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRE=7d
NODE_ENV=development
ADMIN_EMAIL=admin@hogwarts.edu
TEACHER_EMAIL_DOMAIN=hogwarts.edu
STUDENT_EMAIL_DOMAIN=hogwarts.edu
```

### 3. Start the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile
- `POST /api/auth/logout` - Logout user
- `PUT /api/auth/change-password` - Change password

### Students
- `GET /api/students` - Get all students (Admin)
- `GET /api/students/:id` - Get student by ID (Admin)
- `POST /api/students` - Create student (Admin)
- `PUT /api/students/:id` - Update student (Admin)
- `DELETE /api/students/:id` - Delete student (Admin)
- `GET /api/students/profile/me` - Get my profile (Student)
- `PUT /api/students/profile/me` - Update my profile (Student)

### Teachers
- `GET /api/teachers` - Get all teachers (Admin)
- `GET /api/teachers/:id` - Get teacher by ID (Admin)
- `POST /api/teachers` - Create teacher (Admin)
- `PUT /api/teachers/:id` - Update teacher (Admin)
- `DELETE /api/teachers/:id` - Delete teacher (Admin)
- `GET /api/teachers/profile/me` - Get my profile (Teacher)
- `PUT /api/teachers/profile/me` - Update my profile (Teacher)

### Admin
- `GET /api/admin/pending-approvals` - Get pending user approvals
- `PUT /api/admin/approve/:userId` - Approve user
- `PUT /api/admin/reject/:userId` - Reject user
- `GET /api/admin/dashboard/stats` - Get dashboard statistics
- `GET /api/admin/users` - Get all users
- `DELETE /api/admin/users/:userId` - Delete user

### Notices
- `GET /api/notices` - Get all notices
- `GET /api/notices/:id` - Get notice by ID
- `POST /api/notices` - Create notice (Admin)
- `PUT /api/notices/:id` - Update notice (Admin)
- `DELETE /api/notices/:id` - Delete notice (Admin)

### Attendance
- `GET /api/attendance` - Get all attendance records (Admin/Teacher)
- `GET /api/attendance/my-attendance` - Get my attendance (Student)
- `POST /api/attendance/mark` - Mark attendance (Teacher/Admin)
- `POST /api/attendance/bulk-mark` - Bulk mark attendance (Teacher/Admin)

### Marks
- `GET /api/marks` - Get all marks (Admin)
- `GET /api/marks/my-marks` - Get my marks (Student)
- `POST /api/marks` - Add marks (Admin)
- `PUT /api/marks/:id` - Update marks (Admin)
- `POST /api/marks/bulk-add` - Bulk add marks (Admin)
- `DELETE /api/marks/:id` - Delete marks (Admin)

## Database Models

### User
- name
- email (unique)
- password (hashed)
- role (student, teacher, admin)
- status (pending, approved, rejected)
- profileImage
- phone
- address
- isActive
- lastLogin
- timestamps

### Student
- userId (reference to User)
- registerNumber (unique)
- department
- semester
- dateOfBirth
- gender
- fatherName
- motherName
- bloodGroup
- admissionDate
- timestamps

### Teacher
- userId (reference to User)
- employeeId (unique)
- department
- subject
- qualification
- experience
- dateOfBirth
- gender
- joinDate
- specialization
- timestamps

### Notice
- title
- description
- content
- createdBy (reference to User)
- department
- priority
- noticeDate
- expiryDate
- isActive
- attachment
- timestamps

### Attendance
- studentId (reference to Student)
- teacherId (reference to Teacher)
- subject
- date
- status (present, absent, leave)
- remarks
- timestamps

### Marks
- studentId (reference to Student)
- subject
- semester
- internals (0-40)
- externals (0-60)
- total (auto-calculated)
- grade (auto-calculated)
- remarks
- publishedBy (reference to User)
- publishedDate
- timestamps

## Authentication Flow

1. User registers with email and password
2. Role is auto-detected from email
3. User status is set to "pending"
4. Admin approves/rejects the user
5. Approved users can login
6. JWT token is generated on login
7. Token is included in Authorization header: `Bearer <token>`

## Role-Based Access Control

- **Admin**: Full access to all resources
- **Teacher**: Can view students, manage attendance, enter marks, view notices
- **Student**: Can view own profile, attendance, marks, notices

## Error Handling

All errors are returned in JSON format:

```json
{
  "error": "Error message"
}
```

Status codes:
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 409: Conflict
- 500: Server Error
