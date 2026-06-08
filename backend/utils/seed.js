import dotenv from 'dotenv';
dotenv.config();
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Notice from '../models/Notice.js';

const seedDatabase = async () => {
  await connectDB();

  // ── Admin ──────────────────────────────────────────────────────────────
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@hogwarts.edu';
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: 'System Admin',
      email: adminEmail,
      password: 'password',
      role: 'admin',
      status: 'approved',
    });
    console.log('✓ Admin created');
  } else {
    if (admin.status !== 'approved') {
      admin.status = 'approved';
      await admin.save();
      console.log('✓ Admin status fixed → approved');
    } else {
      console.log('• Admin already exists');
    }
  }

  // ── Teachers ───────────────────────────────────────────────────────────
  const teachers = [
    { name: 'Prof. A. Venkatesh',    email: 'teacher@hogwarts.edu',   employeeId: 'HU001', department: 'Computer Science',      subject: 'Data Structures',     qualification: 'Ph.D.', experience: 10 },
    { name: 'Dr. R. Subramaniam',   email: 'subra@hogwarts.edu',      employeeId: 'HU002', department: 'Electronics',            subject: 'Digital Circuits',    qualification: 'Ph.D.', experience: 25 },
    { name: 'Dr. S. Lakshmi Priya', email: 'lakshmi@hogwarts.edu',    employeeId: 'HU003', department: 'Information Technology', subject: 'Web Technologies',    qualification: 'M.Tech', experience: 15 },
  ];

  for (const t of teachers) {
    let u = await User.findOne({ email: t.email });
    if (!u) {
      u = await User.create({ name: t.name, email: t.email, password: 'password', role: 'teacher', status: 'approved', phone: '9876543210' });
      await Teacher.create({ userId: u._id, employeeId: t.employeeId, department: t.department, subject: t.subject, qualification: t.qualification, experience: t.experience });
      console.log(`✓ Teacher: ${t.name}`);
    } else {
      await User.updateOne({ email: t.email }, { $set: { name: t.name, status: 'approved' } });
      console.log(`• Teacher exists (updated): ${t.name}`);
    }
  }

  // ── Students ───────────────────────────────────────────────────────────
  const students = [
    { name: 'Arjun Kumar',     email: 'student@hogwarts.edu',  registerNumber: 'HU2024001', department: 'Computer Science',      semester: 3 },
    { name: 'Priya Sharma',    email: 'priya@hogwarts.edu',    registerNumber: 'HU2024002', department: 'Information Technology', semester: 3 },
    { name: 'Rahul Mehta',     email: 'rahul@hogwarts.edu',    registerNumber: 'HU2024003', department: 'Electronics',            semester: 2 },
    { name: 'Sneha Patel',     email: 'sneha@hogwarts.edu',    registerNumber: 'HU2024004', department: 'Mechanical',             semester: 4 },
    { name: 'Vikram Singh',    email: 'vikram@hogwarts.edu',   registerNumber: 'HU2024005', department: 'Civil',                  semester: 1 },
  ];

  for (const s of students) {
    let u = await User.findOne({ email: s.email });
    if (!u) {
      u = await User.create({ name: s.name, email: s.email, password: 'password', role: 'student', status: 'approved', phone: '9123456780' });
      await Student.create({ userId: u._id, registerNumber: s.registerNumber, department: s.department, semester: s.semester });
      console.log(`✓ Student: ${s.name}`);
    } else {
      await User.updateOne({ email: s.email }, { $set: { name: s.name, status: 'approved' } });
      console.log(`• Student exists (updated): ${s.name}`);
    }
  }

  // ── Remove old Hogwarts users ──────────────────────────────────────────
  const oldEmails = [
    'admin@greenfield.edu','teacher@greenfield.edu','student@greenfield.edu',
    'priya@greenfield.edu','rahul@greenfield.edu','sneha@greenfield.edu',
    'vikram@greenfield.edu','subra@greenfield.edu','lakshmi@greenfield.edu',
  ];
  const deleted = await User.deleteMany({ email: { $in: oldEmails } });
  if (deleted.deletedCount > 0) console.log(`✓ Removed ${deleted.deletedCount} old Greenfield user(s)`);

  // ── Notice ─────────────────────────────────────────────────────────────
  const noticeCount = await Notice.countDocuments();
  if (noticeCount === 0) {
    await Notice.create({
      title: 'Welcome to Hogwarts University CMS',
      description: 'New semester begins next week. Check your dashboard for schedules.',
      content: 'All students and teachers must report to the main hall on Monday at 9 AM.',
      department: 'All',
      priority: 'high',
      createdBy: admin._id,
      isActive: true,
    });
    console.log('✓ Sample notice created');
  }

  console.log('\n✅ Seed complete. Default password for all accounts: password\n');
  process.exit(0);
};

seedDatabase().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
