require('dotenv').config();
const connectDB = require('@jnanagni/database/src/connection');
const { connectQueue, subscribeEvent } = require('@jnanagni/queue');
const Logger = require('@jnanagni/logger');
const emailService = require('./services/emailService');

require('@jnanagni/database');

const logger = new Logger('worker-service');

const startWorker = async () => {
  try {
    await connectDB();
    await connectQueue();

    // Subscribe to events
    await subscribeEvent('user.registered', async (data) => {
      logger.info('Processing user.registered event', data);
      await emailService.sendWelcomeEmail(data.email, data.name);
    });

    await subscribeEvent('event.created', async (data) => {
      logger.info('Processing event.created event', data);
      // Can send notifications to category lead
    });

    await subscribeEvent('registration.created', async (data) => {
      logger.info('Processing registration.created event', data);
      // Can send registration confirmation email
    });

    await subscribeEvent('certificate.generated', async (data) => {
      logger.info('Processing certificate.generated event', data);
      // Can send certificate notification email
    });

    logger.info('✅ Worker Service started and listening to events');
  } catch (error) {
    logger.error('❌ Failed to start worker service', { error: error.message });
    process.exit(1);
  }
};

process.on('SIGTERM', () => {
  logger.warn('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

startWorker();
