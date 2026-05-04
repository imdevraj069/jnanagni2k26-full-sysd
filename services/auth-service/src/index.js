require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('@jnanagni/database/src/connection');
const { connectQueue, publishEvent } = require('@jnanagni/queue');
const { generalLimiter, authLimiter } = require('@jnanagni/database/src/rateLimiter');
const { errorHandler } = require('@jnanagni/database/src/errorHandler');
const Logger = require('@jnanagni/logger');

// Import models
require('@jnanagni/database');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
const PORT = process.env.SERVICE_PORT || 3001;
const logger = new Logger('auth-service');

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(generalLimiter);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', service: 'auth-service' });
});

app.get('/status', (req, res) => {
  res.status(200).json({
    service: 'auth-service',
    status: 'running',
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use('/api/v1/auth', authLimiter, authRoutes);
app.use('/api/v1/users', userRoutes);

// Error handler
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    statusCode: 404,
  });
});

// Start server
const startServer = async () => {
  try {
    await connectDB();
    await connectQueue();

    app.listen(PORT, () => {
      logger.info(`✅ Auth Service running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('❌ Failed to start auth service', { error: error.message });
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGTERM', () => {
  logger.warn('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

startServer();

module.exports = app;
