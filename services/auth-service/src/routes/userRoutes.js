const express = require('express');
const { authenticateToken, authorizeRole } = require('@jnanagni/auth');
const User = require('@jnanagni/database/src/models/user.model');
const { ApiError } = require('@jnanagni/database/src/errorHandler');
const Logger = require('@jnanagni/logger');

const router = express.Router();
const logger = new Logger('auth-service');

// Get user profile
router.get('/profile', authenticateToken, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    res.status(200).json({
      success: true,
      data: user,
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

// Update user
router.put('/:id', authenticateToken, async (req, res, next) => {
  try {
    if (req.user.userId !== req.params.id && req.user.role !== 'admin') {
      throw new ApiError(403, 'Unauthorized');
    }

    const updates = {};
    const allowedFields = ['name', 'phone', 'college', 'branch'];
    
    allowedFields.forEach(field => {
      if (req.body[field]) {
        updates[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
    
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    logger.info('User updated', { userId: req.params.id });

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: user,
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

// Get all users (admin only)
router.get('/', authenticateToken, authorizeRole('admin'), async (req, res, next) => {
  try {
    const { role, page = 1, limit = 10 } = req.query;
    const query = role ? { role } : {};

    const users = await User.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-password');

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      data: users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

// Assign role (admin only)
router.post('/:id/roles', authenticateToken, authorizeRole('admin'), async (req, res, next) => {
  try {
    const { role, specialRoles = [] } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role, specialRoles },
      { new: true }
    );

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    logger.info('User role updated', { userId: req.params.id, role });

    res.status(200).json({
      success: true,
      message: 'User role updated successfully',
      data: user,
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
