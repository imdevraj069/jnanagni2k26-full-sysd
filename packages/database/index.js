// Database Connection
module.exports = {
  connectDB: require('./src/connection'),
};

// Export models
module.exports.models = {
  User: require('./src/models/user.model'),
  Event: require('./src/models/event.model'),
  Registration: require('./src/models/registration.model'),
  Result: require('./src/models/result.model'),
  Certificate: require('./src/models/certificate.model'),
  Attendance: require('./src/models/attendance.model'),
  Pass: require('./src/models/pass.model'),
  PassOrder: require('./src/models/passOrder.model'),
  VolunteerRequest: require('./src/models/volunteerRequest.model'),
};

// Export utilities
module.exports.errorHandler = require('./src/errorHandler');
module.exports.rateLimiter = require('./src/rateLimiter');
