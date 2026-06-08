import dotenv from 'dotenv';
dotenv.config();
import connectDB from '../config/db.js';
import mongoose from 'mongoose';

await connectDB();

const sResult = await mongoose.connection.db.collection('students').deleteMany({ userId: { $exists: false } });
console.log(`Deleted ${sResult.deletedCount} orphan student(s)`);

const tResult = await mongoose.connection.db.collection('teachers').deleteMany({ userId: { $exists: false } });
console.log(`Deleted ${tResult.deletedCount} orphan teacher(s)`);

process.exit(0);
