const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { protect } = require('../middleware/auth');

// Get all tasks
router.get('/', protect, async (req, res) => {
  try {
    const tasks = await Task.find()
      .populate('lead', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create task
router.post('/', protect, async (req, res) => {
  try {
    const { title, lead, assignedTo, dueDate, status } = req.body;
    if (!title || !lead || !assignedTo) {
      return res.status(400).json({ message: 'Title, lead and assignedTo are required' });
    }
    const task = await Task.create({ title, lead, assignedTo, dueDate, status });
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update task status — only the assigned user can update
router.put('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // Authorization: only the assigned user can update status
    if (task.assignedTo.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized. Only the assigned user can update this task.' });
    }

    task.status = req.body.status || task.status;
    await task.save();
    await task.populate('lead', 'name email');
    await task.populate('assignedTo', 'name email');
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
