import ContactMessage from '../models/ContactMessage.js';

// POST /api/contact  — public, no auth required
export const sendMessage = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    const msg = await ContactMessage.create({ name, email, subject, message });
    res.status(201).json({ message: 'Message sent successfully', data: msg });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/contact  — admin only
export const getAllMessages = async (req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// PUT /api/contact/:id/read  — admin only
export const markAsRead = async (req, res) => {
  try {
    const msg = await ContactMessage.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true });
    if (!msg) return res.status(404).json({ error: 'Message not found' });
    res.json({ message: 'Marked as read', data: msg });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DELETE /api/contact/:id  — admin only
export const deleteMessage = async (req, res) => {
  try {
    const msg = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!msg) return res.status(404).json({ error: 'Message not found' });
    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
