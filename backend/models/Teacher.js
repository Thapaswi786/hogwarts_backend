import mongoose from 'mongoose';

const TeacherSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    employeeId: {
      type: String,
      required: [true, 'Please provide an employee ID'],
      unique: true
    },
    department: {
      type: String,
      required: [true, 'Please provide a department'],
      enum: ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'Information Technology']
    },
    subject: {
      type: String,
      required: [true, 'Please provide a subject']
    },
    qualification: {
      type: String,
      default: ''
    },
    experience: {
      type: Number,
      default: 0
    },
    dateOfBirth: {
      type: Date,
      default: null
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
      default: 'other'
    },
    joinDate: {
      type: Date,
      default: Date.now
    },
    specialization: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
);

// Populate user details
TeacherSchema.pre(/^find/, function () {
  if (this.options._recursed) return;
  this.populate({
    path: 'userId',
    select: 'name email phone address profileImage role status'
  });
});

export default mongoose.model('Teacher', TeacherSchema);
