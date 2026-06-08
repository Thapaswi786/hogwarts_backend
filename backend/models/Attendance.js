import mongoose from 'mongoose';

const AttendanceSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
      required: true
    },
    subject: {
      type: String,
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: ['present', 'absent', 'leave'],
      required: true
    },
    remarks: {
      type: String,
      default: ''
    }
  },
  { timestamps: true }
);

// Compound index for preventing duplicates
AttendanceSchema.index({ studentId: 1, teacherId: 1, date: 1, subject: 1 }, { unique: true });

export default mongoose.model('Attendance', AttendanceSchema);
