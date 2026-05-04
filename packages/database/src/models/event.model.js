const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  slug: {
    type: String,
    required: true,
    unique: true,
  },
  description: String,
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EventCategory',
  },
  startDate: Date,
  endDate: Date,
  registrationDeadline: Date,
  venue: String,
  poster: String,
  ruleset: String,
  banner: String,
  soloRegistration: Boolean,
  teamRegistration: Boolean,
  minTeamSize: Number,
  maxTeamSize: Number,
  customForm: [{
    fieldType: String,
    label: String,
    required: Boolean,
    placeholder: String,
    helpText: String,
    validation: String,
    defaultValue: String,
  }],
  coordinators: [mongoose.Schema.Types.ObjectId],
  volunteers: [mongoose.Schema.Types.ObjectId],
  status: {
    type: String,
    enum: ['draft', 'upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'draft',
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

module.exports = mongoose.model('Event', eventSchema);
