const mongoose = require('mongoose');

const passSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    unique: true,
  },
  description: String,
  price: Number,
  validUntil: Date,
  benefits: [String],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Pass', passSchema);
