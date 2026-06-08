import Attendance from '../models/Attendance.js';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Fee from '../models/Fee.js';
import Placement from '../models/Placement.js';

// Get all pending approvals
export const getPendingApprovals = async (req, res) => {
  try {
    const pendingUsers = await User.find({ status: 'pending' }).sort({ createdAt: -1 });

    const approvals = await Promise.all(
      pendingUsers.map(async (user) => {
        let additionalData = null;

        if (user.role === 'student') {
          additionalData = await Student.findOne({ userId: user._id }).populate('userId', 'name email role status');
        } else if (user.role === 'teacher') {
          additionalData = await Teacher.findOne({ userId: user._id }).populate('userId', 'name email role status');
        }

        return {
          user,
          additionalData,
        };
      })
    );

    res.status(200).json(approvals);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Approve user
export const approveUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByIdAndUpdate(
      userId,
      { status: 'approved' },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({
      message: 'User approved successfully',
      user,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Reject user
export const rejectUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      {
        status: 'rejected',
        rejectionReason: reason || 'Rejected by admin',
      },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({
      message: 'User rejected successfully',
      user,
      reason: user.rejectionReason,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get dashboard stats
export const getDashboardStats = async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const totalTeachers = await Teacher.countDocuments();
    const pendingApprovals = await User.countDocuments({ status: 'pending' });

    const studentsByDepartment = await Student.aggregate([
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    const usersByRole = await User.aggregate([
      {
        $match: { status: 'approved' },
      },
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 },
        },
      },
    ]);

    const attendanceStats = await Attendance.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const totalAttendanceRecords = attendanceStats.reduce((sum, item) => sum + item.count, 0);
    const presentCount = attendanceStats.find((item) => item._id === 'present')?.count || 0;
    const attendanceRate = totalAttendanceRecords
      ? Math.round((presentCount / totalAttendanceRecords) * 100)
      : 0;

    const feeSummaryAgg = await Fee.aggregate([
      {
        $group: {
          _id: null,
          totalFees: { $sum: '$totalFees' },
          totalPaid: { $sum: '$paidAmount' },
          totalDue: { $sum: '$dueAmount' },
        },
      },
    ]);

    const feeStatusStats = await Fee.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const placementSummary = await Placement.aggregate([
      {
        $group: {
          _id: '$placementStatus',
          count: { $sum: 1 },
        },
      },
    ]);

    const placedStudents = await Placement.countDocuments({ placementStatus: 'placed' });
    const totalPlacementRecords = await Placement.countDocuments();

    res.status(200).json({
      totalStudents,
      totalTeachers,
      pendingApprovals,
      studentsByDepartment,
      usersByRole,
      attendanceStats,
      attendanceRate,
      totalAttendanceRecords,
      feeSummary: feeSummaryAgg[0] || {
        totalFees: 0,
        totalPaid: 0,
        totalDue: 0,
      },
      feeStatusStats,
      placementSummary,
      placedStudents,
      totalPlacementRecords,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all users
export const getAllUsers = async (req, res) => {
  try {
    const { role, status, search } = req.query;

    const filter = {};

    if (role) filter.role = role;
    if (status) filter.status = status;

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(filter).sort({ createdAt: -1 });

    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update user name/phone (admin)
export const updateUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, phone } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required' });
    const user = await User.findByIdAndUpdate(
      userId,
      { name: name.trim(), ...(phone !== undefined && { phone }) },
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.status(200).json({ message: 'User updated successfully', user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete user
export const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.role === 'student') {
      const student = await Student.findOne({ userId });
      if (student) {
        await Fee.deleteMany({ studentId: student._id });
        await Placement.deleteMany({ studentId: student._id });
        await Student.deleteOne({ userId });
      }
    } else if (user.role === 'teacher') {
      await Teacher.deleteOne({ userId });
    }

    await User.findByIdAndDelete(userId);

    res.status(200).json({
      message: 'User deleted successfully',
      user,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};