const express = require('express');
const { generateToken, verifyToken } = require('@jnanagni/auth');
const { publishEvent } = require('@jnanagni/queue');
const User = require('@jnanagni/database/src/models/user.model');
const Logger = require('@jnanagni/logger');
const { ApiError } = require('@jnanagni/database/src/errorHandler');

const router = express.Router();
const logger = new Logger('auth-service');

// Register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, college, branch, role = 'student' } = req.body;

    if (!email || !password || !name) {
      throw new ApiError(400, 'Missing required fields');
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new ApiError(409, 'Email already registered');
    }

    const jnanagniId = `JGN${Date.now()}`;
    
    const user = new User({
      name,
      email,
      password,
      college,
      branch,
      role,
      jnanagniId,
      isVerified: false,
    });

    await user.save();

    // Publish event
    await publishEvent('user.registered', {
      userId: user._id,
      email: user.email,
      name: user.name,
    });

    const token = generateToken(user._id, user.email, user.role, user.specialRoles || []);

    logger.info('User registered successfully', { userId: user._id, email });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        accessToken: token,
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
          jnanagniId: user.jnanagniId,
        },
      },
      statusCode: 201,
    });
  } catch (error) {
    next(error);
  }
});

// Login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new ApiError(400, 'Email and password are required');
    }

    const user = await User.findOne({ email });
    if (!user) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const token = generateToken(user._id, user.email, user.role, user.specialRoles || []);

    logger.info('User logged in', { userId: user._id, email });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        accessToken: token,
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
          jnanagniId: user.jnanagniId,
        },
      },
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

// Verify Token
router.post('/verify', async (req, res, next) => {
  try {
    const { token } = req.body;

    if (!token) {
      throw new ApiError(400, 'Token is required');
    }

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId);

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    res.status(200).json({
      success: true,
      message: 'Token verified',
      data: { user, decoded },
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
