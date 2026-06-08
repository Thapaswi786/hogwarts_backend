import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';

// Get attendance records
export const getAttendance = async (req, res) => {
  try {
    const { studentId, teacherId, date, subject } = req.query;
    
    let filter = {};
    if (studentId) filter.studentId = studentId;
    if (teacherId) filter.teacherId = teacherId;
    if (subject) filter.subject = subject;
    
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      filter.date = { $gte: startDate, $lt: endDate };
    }
    
    const attendance = await Attendance.find(filter)
      .populate('studentId', 'registerNumber')
      .populate('teacherId', 'employeeId');
    
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get my attendance (Student)
export const getMyAttendance = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user.id });
    
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const attendance = await Attendance.find({ studentId: student._id })
      .populate('teacherId', 'subject employeeId')
      .sort({ date: -1 });
    
    // Calculate attendance percentage by subject
    const attendanceBySubject = {};
    attendance.forEach(record => {
      const subject = record.subject;
      if (!attendanceBySubject[subject]) {
        attendanceBySubject[subject] = { present: 0, absent: 0, leave: 0 };
      }
      attendanceBySubject[subject][record.status]++;
    });

    const attendancePercentage = {};
    Object.keys(attendanceBySubject).forEach(subject => {
      const stats = attendanceBySubject[subject];
      const total = stats.present + stats.absent + stats.leave;
      attendancePercentage[subject] = Math.round((stats.present / total) * 100) || 0;
    });

    res.json({
      records: attendance,
      summary: attendanceBySubject,
      percentage: attendancePercentage
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Mark attendance (Teacher/Admin)
export const markAttendance = async (req, res) => {
  try {
    const { studentId, date, status, remarks, subject } = req.body;

    if (!studentId || !date || !status || !subject) {
      return res.status(400).json({ error: 'Please fill in all required fields' });
    }

    if (!['present', 'absent', 'leave'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Resolve teacherId: find Teacher document by userId
    let teacherDoc = null;
    if (req.user.role === 'teacher') {
      teacherDoc = await Teacher.findOne({ userId: req.user.id });
      if (!teacherDoc) {
        return res.status(404).json({ error: 'Teacher profile not found' });
      }
    } else if (req.user.role === 'admin') {
      // Admin marks attendance: use first teacher or leave as null
      teacherDoc = await Teacher.findOne();
      if (!teacherDoc) {
        return res.status(400).json({ error: 'No teacher found to associate attendance with' });
      }
    }

    const teacherId = teacherDoc._id;

    // Check if record already exists
    const existingRecord = await Attendance.findOne({
      studentId,
      date: new Date(date),
      subject
    });

    if (existingRecord) {
      existingRecord.status = status;
      existingRecord.remarks = remarks || '';
      existingRecord.teacherId = teacherId;
      await existingRecord.save();

      return res.json({
        message: 'Attendance updated successfully',
        attendance: existingRecord
      });
    }

    const attendance = new Attendance({
      studentId,
      teacherId,
      date: new Date(date),
      status,
      remarks: remarks || '',
      subject
    });

    await attendance.save();

    res.status(201).json({
      message: 'Attendance marked successfully',
      attendance
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Bulk mark attendance
export const bulkMarkAttendance = async (req, res) => {
  try {
    const { records } = req.body;

    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ error: 'Please provide attendance records' });
    }

    // Resolve teacherId
    let teacherDoc = null;
    if (req.user.role === 'teacher') {
      teacherDoc = await Teacher.findOne({ userId: req.user.id });
      if (!teacherDoc) return res.status(404).json({ error: 'Teacher profile not found' });
    } else {
      teacherDoc = await Teacher.findOne();
      if (!teacherDoc) return res.status(400).json({ error: 'No teacher found' });
    }

    const teacherId = teacherDoc._id;
    const savedRecords = [];
    const errors = [];

    for (const record of records) {
      try {
        const { studentId, date, status, subject } = record;

        const existingRecord = await Attendance.findOne({
          studentId,
          date: new Date(date),
          subject
        });

        if (existingRecord) {
          existingRecord.status = status;
          existingRecord.teacherId = teacherId;
          await existingRecord.save();
          savedRecords.push(existingRecord);
        } else {
          const newRecord = new Attendance({
            studentId,
            teacherId,
            date: new Date(date),
            status,
            subject
          });
          await newRecord.save();
          savedRecords.push(newRecord);
        }
      } catch (err) {
        errors.push({ record, error: err.message });
      }
    }

    res.json({
      message: 'Attendance marked successfully',
      saved: savedRecords.length,
      errors
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
