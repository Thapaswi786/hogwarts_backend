import Fee from '../models/Fee.js';

// Get my fees (Student)
export const getMyFees = async (req, res) => {
  try {
    const Student = (await import('../models/Student.js')).default;
    const student = await Student.findOne({ userId: req.user.id });
    if (!student) return res.status(404).json({ error: 'Student not found' });

    const fees = await Fee.find({ studentId: student._id }).sort({ createdAt: -1 });
    res.status(200).json(fees);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getAllFees = async (req, res) => {
  try {
    const fees = await Fee.find()
      .populate({
        path: 'studentId',
        populate: {
          path: 'userId',
          select: 'name email',
        },
      })
      .sort({ createdAt: -1 });

    res.status(200).json(fees);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createFee = async (req, res) => {
  try {
    const { studentId, totalFees, paidAmount, paymentDate, paymentMethod, transactionId, remarks } = req.body;

    const dueAmount = Number(totalFees || 0) - Number(paidAmount || 0);

    let status = 'pending';
    if (dueAmount <= 0) status = 'paid';
    else if (Number(paidAmount) > 0) status = 'partial';

    const fee = await Fee.create({
      studentId,
      totalFees,
      paidAmount,
      dueAmount,
      status,
      paymentDate,
      paymentMethod,
      transactionId,
      remarks,
    });

    res.status(201).json(fee);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateFee = async (req, res) => {
  try {
    const { feeId } = req.params;
    const fee = await Fee.findById(feeId);

    if (!fee) {
      return res.status(404).json({ error: 'Fee record not found' });
    }

    Object.assign(fee, req.body);

    fee.dueAmount = Number(fee.totalFees || 0) - Number(fee.paidAmount || 0);

    if (fee.dueAmount <= 0) fee.status = 'paid';
    else if (Number(fee.paidAmount) > 0) fee.status = 'partial';
    else fee.status = 'pending';

    await fee.save();

    const updatedFee = await Fee.findById(fee._id).populate({
      path: 'studentId',
      populate: {
        path: 'userId',
        select: 'name email',
      },
    });

    res.status(200).json(updatedFee);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteFee = async (req, res) => {
  try {
    const { feeId } = req.params;

    const fee = await Fee.findByIdAndDelete(feeId);

    if (!fee) {
      return res.status(404).json({ error: 'Fee record not found' });
    }

    res.status(200).json({
      message: 'Fee deleted successfully',
      fee,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};