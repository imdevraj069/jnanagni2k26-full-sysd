require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('@jnanagni/database/src/connection');
const { connectQueue } = require('@jnanagni/queue');
const { generalLimiter } = require('@jnanagni/database/src/rateLimiter');
const { errorHandler } = require('@jnanagni/database/src/errorHandler');
const Logger = require('@jnanagni/logger');

require('@jnanagni/database');

const resultRoutes = require('./routes/resultRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const certificateRoutes = require('./routes/certificateRoutes');

const app = express();
const PORT = process.env.SERVICE_PORT || 3003;
const logger = new Logger('result-service');

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(generalLimiter);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', service: 'result-service' });
});

// Routes
app.use('/api/v1/results', resultRoutes);
app.use('/api/v1/attendance', attendanceRoutes);
app.use('/api/v1/certificates', certificateRoutes);

app.use(errorHandler);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found', statusCode: 404 });
});

const startServer = async () => {
  try {
    await connectDB();
    await connectQueue();

    app.listen(PORT, () => {
      logger.info(`✅ Result Service running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('❌ Failed to start result service', { error: error.message });
    process.exit(1);
  }
};

process.on('SIGTERM', () => {
  logger.warn('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

startServer();

module.exports = app;
