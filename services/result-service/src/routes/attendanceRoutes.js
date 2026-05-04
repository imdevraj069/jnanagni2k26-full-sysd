const express = require('express');
const { authenticateToken, authorizeRole } = require('@jnanagni/auth');
const Attendance = require('@jnanagni/database/src/models/attendance.model');
const { publishEvent } = require('@jnanagni/queue');
const { ApiError } = require('@jnanagni/database/src/errorHandler');

const router = express.Router();

// Mark attendance
router.post('/mark', authenticateToken, authorizeRole('admin', 'coordinator', 'volunteer'), async (req, res, next) => {
  try {
    const { eventId, userId, round, status } = req.body;

    const attendance = new Attendance({
      event: eventId,
      user: userId,
      round,
      status,
      markedAt: new Date(),
      markedBy: req.user.userId,
    });

    await attendance.save();

    await publishEvent('attendance.marked', {
      attendanceId: attendance._id,
      eventId,
      userId,
      status,
    });

    res.status(201).json({
      success: true,
      message: 'Attendance marked successfully',
      data: attendance,
      statusCode: 201,
    });
  } catch (error) {
    next(error);
  }
});

// Get attendance report
router.get('/report/:eventId', authenticateToken, authorizeRole('admin', 'coordinator'), async (req, res, next) => {
  try {
    const { round, page = 1, limit = 10 } = req.query;
    const query = { event: req.params.eventId };
    if (round) query.round = round;

    const attendance = await Attendance.find(query)
      .populate('user')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Attendance.countDocuments(query);
    const stats = {
      present: await Attendance.countDocuments({ ...query, status: 'present' }),
      absent: await Attendance.countDocuments({ ...query, status: 'absent' }),
      excused: await Attendance.countDocuments({ ...query, status: 'excused' }),
    };

    res.status(200).json({
      success: true,
      data: attendance,
      stats,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
