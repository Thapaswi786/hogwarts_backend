import Marks from '../models/Marks.js';
import Student from '../models/Student.js';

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

// Get marks (admin/teacher)
export const getMarks = async (req, res) => {
  try {
    const { studentId, subject, semester } = req.query;
    const filter = {};
    if (studentId) filter.studentId = studentId;
    if (subject)   filter.subject   = subject;
    if (semester)  filter.semester  = parseInt(semester);
    const marks = await Marks.find(filter).populate('studentId', 'registerNumber');
    res.json(marks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get my marks (student)
export const getMyMarks = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user.id });
    if (!student) return res.status(404).json({ error: 'Student not found' });

    const marks = await Marks.find({ studentId: student._id }).sort({ semester: 1, subject: 1 });

    const bySemester = {};
    marks.forEach(m => {
      const key = String(m.semester);
      if (!bySemester[key]) bySemester[key] = [];
      bySemester[key].push(m);
    });

    res.json({ records: marks, bySemester });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Add / update marks — upsert (teacher/admin)
export const addMarks = async (req, res) => {
  try {
    const { studentId, subject, semester, internals, externals } = req.body;

    if (!studentId || !subject || semester == null || internals == null || externals == null) {
      return res.status(400).json({ error: 'studentId, subject, semester, internals and externals are all required' });
    }

    const intVal = Number(internals);
    const extVal = Number(externals);
    const semVal = Number(semester);

    if (isNaN(intVal) || intVal < 0 || intVal > 40)
      return res.status(400).json({ error: 'Internals must be 0–40' });
    if (isNaN(extVal) || extVal < 0 || extVal > 60)
      return res.status(400).json({ error: 'Externals must be 0–60' });

    const total = intVal + extVal;
    const grade = calcGrade(total);

    const marks = await Marks.findOneAndUpdate(
      { studentId, subject, semester: semVal },
      {
        $set: {
          internals:     intVal,
          externals:     extVal,
          total,
          grade,
          publishedBy:   req.user.id,
          publishedDate: new Date(),
        },
      },
      { new: true, upsert: true }
    );

    res.status(200).json({ message: 'Marks saved successfully', marks });
  } catch (error) {
    console.error('addMarks error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

// Update marks by ID
export const updateMarks = async (req, res) => {
  try {
    const { internals, externals, remarks } = req.body;
    const intVal = Number(internals);
    const extVal = Number(externals);
    const total  = intVal + extVal;
    const grade  = calcGrade(total);

    const marks = await Marks.findByIdAndUpdate(
      req.params.id,
      { $set: { internals: intVal, externals: extVal, total, grade, remarks, publishedDate: new Date() } },
      { new: true }
    );
    if (!marks) return res.status(404).json({ error: 'Marks not found' });
    res.json({ message: 'Marks updated successfully', marks });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Bulk add marks
export const bulkAddMarks = async (req, res) => {
  try {
    const { records } = req.body;
    if (!Array.isArray(records) || records.length === 0)
      return res.status(400).json({ error: 'Please provide marks records' });

    const saved = [];
    const errors = [];

    for (const record of records) {
      try {
        const { studentId, subject, semester, internals, externals } = record;
        const intVal = Number(internals);
        const extVal = Number(externals);
        const semVal = Number(semester);
        const total  = intVal + extVal;
        const grade  = calcGrade(total);

        const m = await Marks.findOneAndUpdate(
          { studentId, subject, semester: semVal },
          { $set: { internals: intVal, externals: extVal, total, grade, publishedBy: req.user.id, publishedDate: new Date() } },
          { new: true, upsert: true }
        );
        saved.push(m);
      } catch (err) {
        errors.push({ record, error: err.message });
      }
    }

    res.json({ message: 'Marks saved', saved: saved.length, errors });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete marks
export const deleteMarks = async (req, res) => {
  try {
    const marks = await Marks.findByIdAndDelete(req.params.id);
    if (!marks) return res.status(404).json({ error: 'Marks not found' });
    res.json({ message: 'Marks deleted successfully', marks });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
