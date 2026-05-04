const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  registration: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Registration',
  },
  round: String,
  status: {
    type: String,
    enum: ['present', 'absent', 'excused'],
    default: 'absent',
  },
  markedAt: Date,
  markedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
