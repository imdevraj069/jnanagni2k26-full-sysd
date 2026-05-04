const express = require('express');
const { authenticateToken, authorizeRole } = require('@jnanagni/auth');
const Result = require('@jnanagni/database/src/models/result.model');
const { publishEvent } = require('@jnanagni/queue');
const { ApiError } = require('@jnanagni/database/src/errorHandler');

const router = express.Router();

// Create result
router.post('/', authenticateToken, authorizeRole('admin', 'category_lead', 'event_coordinator'), async (req, res, next) => {
  try {
    const { eventId, round, registration, rank, score, isQualified, certificateType } = req.body;

    const result = new Result({
      event: eventId,
      round,
      roundNumber: parseInt(round) || 1,
      registration,
      rank,
      score,
      isQualified,
      certificateType,
      verified: true,
    });

    await result.save();

    await publishEvent('result.created', {
      resultId: result._id,
      eventId,
      rank,
    });

    res.status(201).json({
      success: true,
      message: 'Result created successfully',
      data: result,
      statusCode: 201,
    });
  } catch (error) {
    next(error);
  }
});

// Get event results
router.get('/event/:eventId', async (req, res, next) => {
  try {
    const { round, page = 1, limit = 10 } = req.query;
    const query = { event: req.params.eventId };
    if (round) query.round = round;

    const results = await Result.find(query)
      .populate('registration')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ rank: 1 });

    const total = await Result.countDocuments(query);

    res.status(200).json({
      success: true,
      data: results,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

// Publish results
router.post('/:eventId/publish', authenticateToken, authorizeRole('admin', 'category_lead'), async (req, res, next) => {
  try {
    await Result.updateMany(
      { event: req.params.eventId },
      { published: true }
    );

    await publishEvent('results.published', {
      eventId: req.params.eventId,
    });

    res.status(200).json({
      success: true,
      message: 'Results published successfully',
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
