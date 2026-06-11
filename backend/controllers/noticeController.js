import Notice from '../models/Notice.js';

// Get all notices
export const getAllNotices = async (req, res) => {
  try {
    const { department, priority, search } = req.query;

    let filter = { isActive: true };

    if (department && department !== 'All') filter.department = department;
    if (priority) filter.priority = priority;

    // Role-based audience filtering
    const role = req.user?.role;
    if (role === 'student') filter.targetAudience = { $in: ['all', 'students'] };
    else if (role === 'teacher') filter.targetAudience = { $in: ['all', 'teachers'] };

    let notices = await Notice.find(filter).populate('createdBy', 'name email').sort({ createdAt: -1 });

    if (search) {
      notices = notices.filter(n =>
        n.title.toLowerCase().includes(search.toLowerCase()) ||
        n.description.toLowerCase().includes(search.toLowerCase())
      );
    }

    res.json(notices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get notice by ID
export const getNoticeById = async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id).populate('createdBy', 'name email');
    if (!notice) return res.status(404).json({ error: 'Notice not found' });
    res.json(notice);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create notice (Admin only)
export const createNotice = async (req, res) => {
  try {
    const { title, description, content, department, priority, targetAudience, expiryDate, attachment } = req.body;

    if (!title || !description) {
      return res.status(400).json({ error: 'Title and description are required' });
    }

    const notice = new Notice({
      title,
      description,
      content,
      department: department || 'All',
      priority: priority || 'medium',
      targetAudience: targetAudience || 'all',
      expiryDate,
      attachment,
      createdBy: req.user.id
    });

    await notice.save();
    res.status(201).json({ message: 'Notice created successfully', notice });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update notice
export const updateNotice = async (req, res) => {
  try {
    const { title, description, content, department, priority, targetAudience, expiryDate, attachment, isActive } = req.body;

    const notice = await Notice.findByIdAndUpdate(
      req.params.id,
      { title, description, content, department, priority, targetAudience, expiryDate, attachment, isActive },
      { new: true, runValidators: true }
    );

    if (!notice) return res.status(404).json({ error: 'Notice not found' });
    res.json({ message: 'Notice updated successfully', notice });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete notice
export const deleteNotice = async (req, res) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);
    if (!notice) return res.status(404).json({ error: 'Notice not found' });
    res.json({ message: 'Notice deleted successfully', notice });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
