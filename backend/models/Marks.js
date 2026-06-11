import mongoose from 'mongoose';

const MarksSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true
    },
    subject: {
      type: String,
      required: [true, 'Please provide a subject']
    },
    semester: {
      type: Number,
      required: [true, 'Please provide a semester']
    },
    internals: {
      type: Number,
      min: 0,
      max: 40,
      required: true
    },
    externals: {
      type: Number,
      min: 0,
      max: 60,
      required: true
    },
    total: {
      type: Number,
      default: 0
    },
    grade: {
      type: String,
      enum: ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F'],
      default: 'F'
    },
    remarks: {
      type: String,
      default: ''
    },
    publishedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    publishedDate: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

// Compound index — prevents duplicate marks for same student+subject+semester
MarksSchema.index({ studentId: 1, subject: 1, semester: 1 }, { unique: true });

export default mongoose.model('Marks', MarksSchema);
