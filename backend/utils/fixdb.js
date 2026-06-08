import dotenv from 'dotenv';
dotenv.config();
import connectDB from '../config/db.js';
import mongoose from 'mongoose';

await connectDB();

// Drop the stale 'test' database students collection if it exists
try {
  const adminDb = mongoose.connection.db.admin();
  const dbs = await adminDb.listDatabases();
  console.log('Databases:', dbs.databases.map(d => d.name));
} catch(e) { console.log('Cannot list dbs:', e.message); }

// Drop problematic index on students collection
try {
  await mongoose.connection.db.collection('students').dropIndex('rollNumber_1');
  console.log('Dropped rollNumber_1 index');
} catch(e) { console.log('Index drop skipped:', e.message); }

// Delete orphan student docs (no matching User)
const students = await mongoose.connection.db.collection('students').find({}).toArray();
console.log('Raw students:', students.map(s => ({ id: s._id, userId: s.userId, reg: s.registerNumber })));

process.exit(0);
