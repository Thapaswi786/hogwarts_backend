import dotenv from 'dotenv';
dotenv.config();
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';

await connectDB();

// Remove any users without a name (corrupt docs)
const deleted = await User.deleteMany({ $or: [{ name: { $exists: false } }, { name: '' }] });
console.log(`Deleted ${deleted.deletedCount} corrupt user(s)`);

const users = await User.find({}, { name: 1, email: 1, role: 1, status: 1 });
console.log('Current users:', JSON.stringify(users, null, 2));

const students = await Student.find({});
console.log('Current students:', students.length);

const teachers = await Teacher.find({});
console.log('Current teachers:', teachers.length);

process.exit(0);
