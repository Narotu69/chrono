const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const authMiddleware = require('../middleware/auth');

// All event routes require a valid JWT
router.use(authMiddleware);

// GET /api/events — fetch only this user's events
router.get('/', async (req, res) => {
  try {
    const events = await Event.find({ userId: req.userId }).sort({ date: 1, start: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/events — create a new event for this user
router.post('/', async (req, res) => {
  try {
    const event = new Event({ ...req.body, userId: req.userId });
    const saved = await event.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/events/:id — update only if it belongs to this user
router.put('/:id', async (req, res) => {
  try {
    const updated = await Event.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'Event not found.' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/events/:id — delete only if it belongs to this user
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Event.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!deleted) return res.status(404).json({ error: 'Event not found.' });
    res.json({ message: 'Event deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
