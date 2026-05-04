const express = require('express');
const { authenticateToken } = require('@jnanagni/auth');
const Registration = require('@jnanagni/database/src/models/registration.model');
const Event = require('@jnanagni/database/src/models/event.model');
const { publishEvent } = require('@jnanagni/queue');
const { ApiError } = require('@jnanagni/database/src/errorHandler');

const router = express.Router();

// Register for event
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const { eventId, participationType, teamName, customFormResponses } = req.body;

    const event = await Event.findById(eventId);
    if (!event) {
      throw new ApiError(404, 'Event not found');
    }

    // Check if user already registered
    const existing = await Registration.findOne({
      event: eventId,
      user: req.user.userId,
    });

    if (existing) {
      throw new ApiError(409, 'Already registered for this event');
    }

    const registration = new Registration({
      event: eventId,
      user: req.user.userId,
      participationType,
      teamName,
      customFormResponses,
      status: 'confirmed',
    });

    await registration.save();

    await publishEvent('registration.created', {
      registrationId: registration._id,
      eventId,
      userId: req.user.userId,
      participationType,
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: registration,
      statusCode: 201,
    });
  } catch (error) {
    next(error);
  }
});

// Get user registrations
router.get('/user/my', authenticateToken, async (req, res, next) => {
  try {
    const registrations = await Registration.find({ user: req.user.userId })
      .populate('event');

    res.status(200).json({
      success: true,
      data: registrations,
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

// Get event registrations (admin/coordinator only)
router.get('/event/:eventId', authenticateToken, async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const registrations = await Registration.find({ event: req.params.eventId })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('user');

    const total = await Registration.countDocuments({ event: req.params.eventId });

    res.status(200).json({
      success: true,
      data: registrations,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

// Cancel registration
router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id);

    if (!registration) {
      throw new ApiError(404, 'Registration not found');
    }

    if (registration.user.toString() !== req.user.userId) {
      throw new ApiError(403, 'Unauthorized');
    }

    await Registration.deleteOne({ _id: req.params.id });

    await publishEvent('registration.cancelled', {
      registrationId: req.params.id,
      userId: req.user.userId,
    });

    res.status(200).json({
      success: true,
      message: 'Registration cancelled successfully',
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
