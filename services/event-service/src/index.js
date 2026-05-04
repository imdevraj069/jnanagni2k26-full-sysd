require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('@jnanagni/database/src/connection');
const { connectQueue } = require('@jnanagni/queue');
const { generalLimiter } = require('@jnanagni/database/src/rateLimiter');
const { errorHandler } = require('@jnanagni/database/src/errorHandler');
const Logger = require('@jnanagni/logger');

require('@jnanagni/database');

const eventRoutes = require('./routes/eventRoutes');
const registrationRoutes = require('./routes/registrationRoutes');
const teamRoutes = require('./routes/teamRoutes');

const app = express();
const PORT = process.env.SERVICE_PORT || 3002;
const logger = new Logger('event-service');

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(generalLimiter);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', service: 'event-service' });
});

// Routes
app.use('/api/v1/events', eventRoutes);
app.use('/api/v1/registrations', registrationRoutes);
app.use('/api/v1/teams', teamRoutes);

app.use(errorHandler);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found', statusCode: 404 });
});

const startServer = async () => {
  try {
    await connectDB();
    await connectQueue();

    app.listen(PORT, () => {
      logger.info(`✅ Event Service running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('❌ Failed to start event service', { error: error.message });
    process.exit(1);
  }
};

process.on('SIGTERM', () => {
  logger.warn('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

startServer();

module.exports = app;
