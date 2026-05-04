const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
  certificateId: {
    type: String,
    unique: true,
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
  result: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Result',
  },
  type: {
    type: String,
    enum: ['participation', 'excellence', 'winner', 'completion'],
    required: true,
  },
  certificateContent: String,
  qrCode: String,
  issuedDate: {
    type: Date,
    default: Date.now,
  },
  isVerified: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

module.exports = mongoose.model('Certificate', certificateSchema);
