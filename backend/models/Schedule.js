const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema(
  {
    weddingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Wedding', required: true },
    eventName: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true },
    time: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true }
  },
  { timestamps: true }
);

scheduleSchema.index({ date: 1, time: 1, venue: 1 }, { unique: true });

module.exports = mongoose.model('Schedule', scheduleSchema);
