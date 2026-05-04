const express = require('express');
const { authenticateToken } = require('@jnanagni/auth');
const Registration = require('@jnanagni/database/src/models/registration.model');
const { publishEvent } = require('@jnanagni/queue');
const { ApiError } = require('@jnanagni/database/src/errorHandler');

const router = express.Router();

// Create team
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const { eventId, teamName, maxTeamSize } = req.body;

    const registration = new Registration({
      event: eventId,
      teamLeader: req.user.userId,
      teamName,
      participationType: 'team',
      teamMembers: [{
        userId: req.user.userId,
        status: 'accepted',
      }],
    });

    await registration.save();

    await publishEvent('team.created', {
      registrationId: registration._id,
      teamName,
      leaderId: req.user.userId,
    });

    res.status(201).json({
      success: true,
      message: 'Team created successfully',
      data: registration,
      statusCode: 201,
    });
  } catch (error) {
    next(error);
  }
});

// Invite team member
router.post('/:teamId/invite', authenticateToken, async (req, res, next) => {
  try {
    const { email } = req.body;
    const team = await Registration.findById(req.params.teamId);

    if (!team || team.teamLeader.toString() !== req.user.userId) {
      throw new ApiError(403, 'Unauthorized');
    }

    team.teamMembers.push({
      email,
      status: 'pending',
    });

    await team.save();

    await publishEvent('team.member.invited', {
      teamId: req.params.teamId,
      email,
    });

    res.status(200).json({
      success: true,
      message: 'Invitation sent successfully',
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

// Accept team invitation
router.post('/:teamId/accept', authenticateToken, async (req, res, next) => {
  try {
    const team = await Registration.findById(req.params.teamId);

    if (!team) {
      throw new ApiError(404, 'Team not found');
    }

    const member = team.teamMembers.find(m => m.email === req.user.email);
    if (!member) {
      throw new ApiError(404, 'Invitation not found');
    }

    member.status = 'accepted';
    member.userId = req.user.userId;

    await team.save();

    await publishEvent('team.member.accepted', {
      teamId: req.params.teamId,
      userId: req.user.userId,
    });

    res.status(200).json({
      success: true,
      message: 'Invitation accepted',
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
