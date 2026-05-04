const express = require('express');
const { authenticateToken, authorizeRole } = require('@jnanagni/auth');
const Event = require('@jnanagni/database/src/models/event.model');
const { publishEvent } = require('@jnanagni/queue');
const { ApiError } = require('@jnanagni/database/src/errorHandler');

const router = express.Router();

// Create event (admin/lead only)
router.post('/', authenticateToken, authorizeRole('admin', 'category_lead'), async (req, res, next) => {
  try {
    const { name, slug, description, category, startDate, endDate, registrationDeadline, venue } = req.body;

    const existingEvent = await Event.findOne({ slug });
    if (existingEvent) {
      throw new ApiError(409, 'Event slug already exists');
    }

    const event = new Event({
      name,
      slug,
      description,
      category,
      startDate,
      endDate,
      registrationDeadline,
      venue,
      status: 'draft',
      coordinators: [req.user.userId],
    });

    await event.save();

    await publishEvent('event.created', {
      eventId: event._id,
      name: event.name,
      createdBy: req.user.userId,
    });

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event,
      statusCode: 201,
    });
  } catch (error) {
    next(error);
  }
});

// Get all events
router.get('/', async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = status ? { status } : {};

    const events = await Event.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Event.countDocuments(query);

    res.status(200).json({
      success: true,
      data: events,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

// Get event by ID
router.get('/:id', async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      throw new ApiError(404, 'Event not found');
    }

    res.status(200).json({
      success: true,
      data: event,
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

// Update event
router.put('/:id', authenticateToken, authorizeRole('admin', 'category_lead'), async (req, res, next) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!event) {
      throw new ApiError(404, 'Event not found');
    }

    await publishEvent('event.updated', {
      eventId: event._id,
      name: event.name,
    });

    res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      data: event,
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

// Publish event
router.post('/:id/publish', authenticateToken, authorizeRole('admin', 'category_lead'), async (req, res, next) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { status: 'upcoming' },
      { new: true }
    );

    if (!event) {
      throw new ApiError(404, 'Event not found');
    }

    await publishEvent('event.published', {
      eventId: event._id,
      name: event.name,
    });

    res.status(200).json({
      success: true,
      message: 'Event published successfully',
      data: event,
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
