import Marks from '../models/Marks.js';
import Student from '../models/Student.js';

// Get marks
export const getMarks = async (req, res) => {
  try {
    const { studentId, subject, semester } = req.query;
    
    let filter = {};
    if (studentId) filter.studentId = studentId;
    if (subject) filter.subject = subject;
    if (semester) filter.semester = parseInt(semester);
    
    const marks = await Marks.find(filter)
      .populate('studentId', 'registerNumber')
      .populate('publishedBy', 'name');
    
    res.json(marks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get my marks (Student)
export const getMyMarks = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user.id });
    
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const marks = await Marks.find({ studentId: student._id })
      .populate('publishedBy', 'name');
    
    // Group by semester
    const marksBySemester = {};
    marks.forEach(mark => {
      if (!marksBySemester[mark.semester]) {
        marksBySemester[mark.semester] = [];
      }
      marksBySemester[mark.semester].push(mark);
    });

    res.json({
      records: marks,
      bySemester: marksBySemester
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Add marks (Teacher/Admin) — upsert: update if exists
export const addMarks = async (req, res) => {
  try {
    const { studentId, subject, semester, internals, externals } = req.body;

    if (!studentId || !subject || !semester || internals === undefined || externals === undefined) {
      return res.status(400).json({ error: 'Please fill in all required fields' });
    }

    if (internals < 0 || internals > 40 || externals < 0 || externals > 60) {
      return res.status(400).json({ error: 'Invalid marks range' });
    }

    const marks = await Marks.findOneAndUpdate(
      { studentId, subject, semester },
      { internals, externals, publishedBy: req.user.id, publishedDate: new Date() },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({ message: 'Marks saved successfully', marks });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update marks
export const updateMarks = async (req, res) => {
  try {
    const { internals, externals, remarks } = req.body;

    const marks = await Marks.findByIdAndUpdate(
      req.params.id,
      {
        internals,
        externals,
        remarks,
        publishedDate: new Date()
      },
      { new: true, runValidators: true }
    );

    if (!marks) {
      return res.status(404).json({ error: 'Marks not found' });
    }

    res.json({
      message: 'Marks updated successfully',
      marks
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Bulk add marks
export const bulkAddMarks = async (req, res) => {
  try {
    const { records } = req.body;

    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ error: 'Please provide marks records' });
    }

    const savedRecords = [];
    const errors = [];

    for (const record of records) {
      try {
        const { studentId, subject, semester, internals, externals } = record;

        const existingMarks = await Marks.findOne({
          studentId,
          subject,
          semester
        });

        if (existingMarks) {
          existingMarks.internals = internals;
          existingMarks.externals = externals;
          existingMarks.publishedDate = new Date();
          await existingMarks.save();
          savedRecords.push(existingMarks);
        } else {
          const newMarks = new Marks({
            studentId,
            subject,
            semester,
            internals,
            externals,
            publishedBy: req.user.id,
            publishedDate: new Date()
          });
          await newMarks.save();
          savedRecords.push(newMarks);
        }
      } catch (err) {
        errors.push({ record, error: err.message });
      }
    }

    res.json({
      message: 'Marks added successfully',
      saved: savedRecords.length,
      errors
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete marks
export const deleteMarks = async (req, res) => {
  try {
    const marks = await Marks.findByIdAndDelete(req.params.id);

    if (!marks) {
      return res.status(404).json({ error: 'Marks not found' });
    }

    res.json({
      message: 'Marks deleted successfully',
      marks
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
