import mongoose from 'mongoose';

const placementSchema = new mongoose.Schema(
  {
    studentName: { type: String, required: true, trim: true },
    company:     { type: String, required: true, trim: true },
    role:        { type: String, default: '' },
    package:     { type: String, default: '' },
    year:        { type: Number, default: () => new Date().getFullYear() },
    status: {
      type: String,
      enum: ['placed', 'in-process', 'not-placed'],
      default: 'placed',
    },
  },
  { timestamps: true }
);

// Delete cached model before re-registering to avoid OverwriteModelError on hot-reload
delete mongoose.connection.models['Placement'];
delete mongoose.models['Placement'];

export default mongoose.model('Placement', placementSchema);
