require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('@jnanagni/database/src/connection');
const { generalLimiter } = require('@jnanagni/database/src/rateLimiter');
const { errorHandler } = require('@jnanagni/database/src/errorHandler');
const Logger = require('@jnanagni/logger');

require('@jnanagni/database');

const analyticsRoutes = require('./routes/analyticsRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();
const PORT = process.env.SERVICE_PORT || 3004;
const logger = new Logger('read-service');

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(generalLimiter);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', service: 'read-service' });
});

// Routes
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);

app.use(errorHandler);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found', statusCode: 404 });
});

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      logger.info(`✅ Read Service running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('❌ Failed to start read service', { error: error.message });
    process.exit(1);
  }
};

process.on('SIGTERM', () => {
  logger.warn('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

startServer();

module.exports = app;
