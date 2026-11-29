const mongoose = require('mongoose');

const weddingSchema = new mongoose.Schema(
  {
    weddingName: { type: String, required: true, trim: true },
    weddingDate: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    totalBudget: { type: Number, required: true, min: 0.01 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Wedding', weddingSchema);
