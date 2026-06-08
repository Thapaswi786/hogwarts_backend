import Placement from '../models/Placement.js';

export const getAllPlacements = async (req, res) => {
  try {
    const placements = await Placement.find()
      .populate({
        path: 'studentId',
        populate: {
          path: 'userId',
          select: 'name email',
        },
      })
      .sort({ createdAt: -1 });

    res.status(200).json(placements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createPlacement = async (req, res) => {
  try {
    const placement = await Placement.create(req.body);
    res.status(201).json(placement);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updatePlacement = async (req, res) => {
  try {
    const { placementId } = req.params;

    const placement = await Placement.findByIdAndUpdate(placementId, req.body, {
      new: true,
      runValidators: true,
    }).populate({
      path: 'studentId',
      populate: {
        path: 'userId',
        select: 'name email',
      },
    });

    if (!placement) {
      return res.status(404).json({ error: 'Placement record not found' });
    }

    res.status(200).json(placement);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deletePlacement = async (req, res) => {
  try {
    const { placementId } = req.params;

    const placement = await Placement.findByIdAndDelete(placementId);

    if (!placement) {
      return res.status(404).json({ error: 'Placement record not found' });
    }

    res.status(200).json({
      message: 'Placement deleted successfully',
      placement,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};