import mongoose from 'mongoose';

const placementSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    companyName: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    packageOffered: {
      type: Number,
      default: 0,
    },
    placementStatus: {
      type: String,
      enum: ['placed', 'not_placed', 'interviewing', 'offer_received'],
      default: 'not_placed',
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    joiningDate: {
      type: Date,
      default: null,
    },
    remarks: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Placement', placementSchema);