const express = require('express');
const { authenticateToken } = require('@jnanagni/auth');
const User = require('@jnanagni/database/src/models/user.model');
const Event = require('@jnanagni/database/src/models/event.model');
const Registration = require('@jnanagni/database/src/models/registration.model');

const router = express.Router();

// Get admin dashboard stats
router.get('/admin', authenticateToken, async (req, res, next) => {
  try {
    const pendingRegistrations = await Registration.countDocuments({ status: 'pending' });
    const recentEvents = await Event.find().limit(10).sort({ createdAt: -1 });
    const activeUsers = await User.countDocuments({ isVerified: true });

    res.status(200).json({
      success: true,
      data: {
        pendingRegistrations,
        recentEvents,
        activeUsers,
      },
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

// Get vendor dashboard
router.get('/vendor', authenticateToken, async (req, res, next) => {
  try {
    const userRegistrations = await Registration.find({ user: req.user.userId })
      .populate('event');

    const registeredEvents = userRegistrations.length;
    const upcomingEvents = userRegistrations.filter(
      r => new Date(r.event.startDate) > new Date()
    ).length;

    res.status(200).json({
      success: true,
      data: {
        registeredEvents,
        upcomingEvents,
        registrations: userRegistrations,
      },
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
