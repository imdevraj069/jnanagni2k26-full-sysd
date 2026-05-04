const express = require('express');
const { authenticateToken, authorizeRole } = require('@jnanagni/auth');
const { v4: uuidv4 } = require('uuid');
const Certificate = require('@jnanagni/database/src/models/certificate.model');
const Result = require('@jnanagni/database/src/models/result.model');
const { publishEvent } = require('@jnanagni/queue');
const { ApiError } = require('@jnanagni/database/src/errorHandler');

const router = express.Router();

// Generate certificates
router.post('/generate/:eventId', authenticateToken, authorizeRole('admin', 'category_lead'), async (req, res, next) => {
  try {
    const results = await Result.find({ event: req.params.eventId, published: true })
      .populate('registration');

    let generatedCount = 0;

    for (const result of results) {
      // Check if certificate already exists
      const exists = await Certificate.findOne({ result: result._id });
      if (exists) continue;

      const certificateId = `CERT-JGN${Date.now()}-${uuidv4().substring(0, 8).toUpperCase()}`;

      const certificate = new Certificate({
        certificateId,
        user: result.registration.user,
        event: req.params.eventId,
        result: result._id,
        type: result.certificateType || 'participation',
        isuedDate: new Date(),
      });

      await certificate.save();
      generatedCount++;

      await publishEvent('certificate.generated', {
        certificateId: certificate._id,
        userId: certificate.user,
      });
    }

    res.status(200).json({
      success: true,
      message: `${generatedCount} certificates generated successfully`,
      generatedCount,
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

// Get user certificates
router.get('/user/my', authenticateToken, async (req, res, next) => {
  try {
    const certificates = await Certificate.find({ user: req.user.userId })
      .populate('event');

    res.status(200).json({
      success: true,
      data: certificates,
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

// Verify certificate (public)
router.get('/verify/:certificateId', async (req, res, next) => {
  try {
    const certificate = await Certificate.findOne({ certificateId: req.params.certificateId });

    if (!certificate) {
      throw new ApiError(404, 'Certificate not found');
    }

    res.status(200).json({
      success: true,
      data: {
        valid: certificate.isVerified,
        certificateId: certificate.certificateId,
        issuedDate: certificate.issuedDate,
        type: certificate.type,
      },
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
