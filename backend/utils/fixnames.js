import dotenv from 'dotenv';
dotenv.config();
import connectDB from '../config/db.js';
import User from '../models/User.js';

await connectDB();

// Fix name mismatches and ensure all demo users are approved
const fixes = [
  { email: 'teacher@hogwarts.edu',     name: 'Prof. Severus Snape' },
  { email: 'student@hogwarts.edu',     name: 'Harry Potter' },
  { email: 'admin@hogwarts.edu',       name: 'System Admin' },
  { email: 'dumbledore@hogwarts.edu',  name: 'Prof. Albus Dumbledore' },
  { email: 'mcgonagall@hogwarts.edu',  name: 'Prof. Minerva McGonagall' },
  { email: 'hermione@hogwarts.edu',    name: 'Hermione Granger' },
  { email: 'ron@hogwarts.edu',         name: 'Ron Weasley' },
  { email: 'draco@hogwarts.edu',       name: 'Draco Malfoy' },
  { email: 'neville@hogwarts.edu',     name: 'Neville Longbottom' },
];

for (const fix of fixes) {
  const result = await User.updateOne(
    { email: fix.email },
    { $set: { name: fix.name, status: 'approved' } }
  );
  if (result.modifiedCount > 0) console.log(`✓ Fixed: ${fix.email} → ${fix.name}`);
  else console.log(`• OK: ${fix.email}`);
}

process.exit(0);
