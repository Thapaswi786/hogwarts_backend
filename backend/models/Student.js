import mongoose from 'mongoose';

const StudentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    registerNumber: {
      type: String,
      required: [true, 'Please provide a register number'],
      unique: true
    },
    department: {
      type: String,
      required: [true, 'Please provide a department'],
      enum: ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'Information Technology']
    },
    semester: {
      type: Number,
      required: [true, 'Please provide a semester'],
      min: 1,
      max: 8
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
    fatherName: {
      type: String,
      default: ''
    },
    motherName: {
      type: String,
      default: ''
    },
    bloodGroup: {
      type: String,
      default: ''
    },
    admissionDate: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// Populate user details
StudentSchema.pre(/^find/, function () {
  if (this.options._recursed) return;
  this.populate({
    path: 'userId',
    select: 'name email phone address profileImage role status'
  });
});

export default mongoose.model('Student', StudentSchema);
