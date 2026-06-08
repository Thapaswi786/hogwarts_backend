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
      default: function() {
        return this.internals + this.externals;
      }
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

function calcGrade(total) {
  if (total >= 90) return 'A+';
  if (total >= 80) return 'A';
  if (total >= 70) return 'B+';
  if (total >= 60) return 'B';
  if (total >= 50) return 'C+';
  if (total >= 40) return 'C';
  if (total >= 30) return 'D';
  return 'F';
}

// pre-save hook (for new docs)
MarksSchema.pre('save', function (next) {
  this.total = this.internals + this.externals;
  this.grade = calcGrade(this.total);
  next();
});

// pre-findOneAndUpdate hook (for upserts/updates)
MarksSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate();
  const internals = update.internals ?? update.$set?.internals;
  const externals = update.externals ?? update.$set?.externals;
  if (internals !== undefined && externals !== undefined) {
    const total = Number(internals) + Number(externals);
    this.set({ total, grade: calcGrade(total) });
  }
  next();
});

// Compound index for preventing duplicates
MarksSchema.index({ studentId: 1, subject: 1, semester: 1 }, { unique: true });

export default mongoose.model('Marks', MarksSchema);
