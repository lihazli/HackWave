const express = require('express');
const router  = express.Router();
const User    = require('../models/User');
const auth    = require('../middleware/auth');

// ── Top 10 users ──────────────────────────────────────────────────────────────
router.get('/', auth, async (req, res) => {
  try {
    const topUsers = await User.find()
      .select('username department shieldPoints rank reportsSubmitted correctReports badges')
      .sort({ shieldPoints: -1 })
      .limit(10);
    res.json(topUsers);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ── Department standings ──────────────────────────────────────────────────────
router.get('/departments', auth, async (req, res) => {
  try {
    const deptStats = await User.aggregate([
      {
        $group: {
          _id:          '$department',
          totalPoints:  { $sum: '$shieldPoints' },
          totalReports: { $sum: '$reportsSubmitted' },
          memberCount:  { $sum: 1 }
        }
      },
      { $sort: { totalPoints: -1 } }
    ]);
    res.json(deptStats);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;