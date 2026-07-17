const mongoose = require('mongoose');

const recurrenceSchema = new mongoose.Schema({
  rule: {
    type: String,
    enum: ['none', 'daily', 'weekly', 'monthly', 'yearly'],
    default: 'none',
  },
  endDate: { type: String, default: '' }, // "YYYY-MM-DD" or ""
}, { _id: false });

const eventSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title:    { type: String, required: true, trim: true, maxlength: 80 },
    date:     { type: String, required: true },   // "YYYY-MM-DD"
    start:    { type: String, default: '' },       // "HH:MM" or ""
    end:      { type: String, default: '' },
    allDay:   { type: Boolean, default: false },
    category: {
      type: String,
      enum: ['personal', 'work', 'health', 'social'],
      default: 'personal',
    },
    notes:    { type: String, default: '', maxlength: 2000 },
    location: { type: String, default: '', maxlength: 200 },
    recurrence: { type: recurrenceSchema, default: () => ({ rule: 'none', endDate: '' }) },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
