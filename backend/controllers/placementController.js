import Placement from '../models/Placement.js';

export const getAllPlacements = async (req, res) => {
  try {
    const placements = await Placement.find().sort({ createdAt: -1 });
    res.status(200).json(placements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createPlacement = async (req, res) => {
  try {
    const { studentName, company } = req.body;
    if (!studentName || !company) {
      return res.status(400).json({ error: 'Student name and company are required' });
    }
    const placement = await Placement.create({
      studentName:  req.body.studentName,
      company:      req.body.company,
      role:         req.body.role     || '',
      package:      req.body.package  || '',
      year:         Number(req.body.year) || new Date().getFullYear(),
      status:       req.body.status   || 'placed',
    });
    res.status(201).json(placement);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updatePlacement = async (req, res) => {
  try {
    const placement = await Placement.findByIdAndUpdate(
      req.params.placementId,
      {
        studentName: req.body.studentName,
        company:     req.body.company,
        role:        req.body.role,
        package:     req.body.package,
        year:        req.body.year,
        status:      req.body.status,
      },
      { new: true, runValidators: true }
    );
    if (!placement) return res.status(404).json({ error: 'Placement record not found' });
    res.status(200).json(placement);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deletePlacement = async (req, res) => {
  try {
    const placement = await Placement.findByIdAndDelete(req.params.placementId);
    if (!placement) return res.status(404).json({ error: 'Placement record not found' });
    res.status(200).json({ message: 'Placement deleted successfully', placement });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
