const express = require('express');
const User = require('@jnanagni/database/src/models/user.model');
const Event = require('@jnanagni/database/src/models/event.model');
const Registration = require('@jnanagni/database/src/models/registration.model');
const Certificate = require('@jnanagni/database/src/models/certificate.model');

const router = express.Router();

// Get system statistics
router.get('/stats', async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalEvents = await Event.countDocuments();
    const totalRegistrations = await Registration.countDocuments();
    const totalCertificates = await Certificate.countDocuments();

    const upcomingEvents = await Event.countDocuments({ status: 'upcoming' });
    const ongoingEvents = await Event.countDocuments({ status: 'ongoing' });
    const completedEvents = await Event.countDocuments({ status: 'completed' });

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalEvents,
        totalRegistrations,
        totalCertificates,
        eventStats: {
          upcoming: upcomingEvents,
          ongoing: ongoingEvents,
          completed: completedEvents,
        },
      },
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

// Get user analytics
router.get('/users', async (req, res, next) => {
  try {
    const { role } = req.query;
    const query = role ? { role } : {};

    const usersByRole = await User.aggregate([
      { $match: query },
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]);

    const totalByStatus = await User.aggregate([
      { $group: { _id: '$paymentStatus', count: { $sum: 1 } } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        byRole: usersByRole,
        byPaymentStatus: totalByStatus,
      },
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

// Get event analytics
router.get('/events/:eventId', async (req, res, next) => {
  try {
    const registrationStats = await Registration.aggregate([
      { $match: { event: new (require('mongoose')).mongo.ObjectId(req.params.eventId) } },
      { $group: { _id: '$participationType', count: { $sum: 1 } } },
    ]);

    const certificateStats = await Certificate.countDocuments({ event: req.params.eventId });

    res.status(200).json({
      success: true,
      data: {
        registrations: registrationStats,
        certificates: certificateStats,
      },
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
