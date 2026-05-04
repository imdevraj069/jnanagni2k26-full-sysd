const fs = require('fs');
const path = require('path');

const LOG_LEVELS = {
  ERROR: 'ERROR',
  WARN: 'WARN',
  INFO: 'INFO',
  DEBUG: 'DEBUG',
};

class Logger {
  constructor(serviceName) {
    this.serviceName = serviceName;
    this.logDir = process.env.LOG_DIR || './logs';
    this.createLogDirectory();
  }

  createLogDirectory() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  getTimestamp() {
    return new Date().toISOString();
  }

  formatMessage(level, message, data = {}) {
    return JSON.stringify({
      timestamp: this.getTimestamp(),
      service: this.serviceName,
      level,
      message,
      ...data,
    });
  }

  writeLog(level, message, data) {
    const logFile = path.join(this.logDir, `${this.serviceName}-${level.toLowerCase()}.log`);
    const logMessage = this.formatMessage(level, message, data) + '\n';
    
    fs.appendFileSync(logFile, logMessage);
    console.log(`[${this.serviceName}] ${level}: ${message}`, data);
  }

  error(message, data) {
    this.writeLog(LOG_LEVELS.ERROR, message, data);
  }

  warn(message, data) {
    this.writeLog(LOG_LEVELS.WARN, message, data);
  }

  info(message, data) {
    this.writeLog(LOG_LEVELS.INFO, message, data);
  }

  debug(message, data) {
    if (process.env.LOG_LEVEL === 'debug') {
      this.writeLog(LOG_LEVELS.DEBUG, message, data);
    }
  }
}

module.exports = Logger;
