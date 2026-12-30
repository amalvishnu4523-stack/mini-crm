const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const Task = require('../models/Task');
const { protect } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [leadStats, taskStats] = await Promise.all([
      Lead.aggregate([
        { $match: { isDeleted: false } },
        {
          $facet: {
            totalLeads: [{ $count: 'count' }],
            qualifiedLeads: [
              { $match: { status: 'Qualified' } },
              { $count: 'count' },
            ],
          },
        },
      ]),

      Task.aggregate([
        {
          $facet: {
            tasksDueToday: [
              { $match: { dueDate: { $gte: today, $lt: tomorrow }, status: { $ne: 'Done' } } },
              { $count: 'count' },
            ],
            completedTasks: [
              { $match: { status: 'Done' } },
              { $count: 'count' },
            ],
          },
        },
      ]),
    ]);

    res.json({
      totalLeads:     leadStats[0].totalLeads[0]?.count     || 0,
      qualifiedLeads: leadStats[0].qualifiedLeads[0]?.count || 0,
      tasksDueToday:  taskStats[0].tasksDueToday[0]?.count  || 0,
      completedTasks: taskStats[0].completedTasks[0]?.count || 0,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
