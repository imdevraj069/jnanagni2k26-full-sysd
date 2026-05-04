const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
  round: {
    type: String,
    required: true,
  },
  roundNumber: Number,
  registration: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Registration',
  },
  rank: Number,
  score: Number,
  isQualified: Boolean,
  certificateType: {
    type: String,
    enum: ['participation', 'excellence', 'winner', 'completion'],
  },
  remarks: String,
  verified: {
    type: Boolean,
    default: false,
  },
  published: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

module.exports = mongoose.model('Result', resultSchema);
