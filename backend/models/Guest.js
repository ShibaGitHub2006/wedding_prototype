const mongoose = require('mongoose');

const guestSchema = new mongoose.Schema(
  {
    guestName: { type: String, required: true, trim: true },
    contactDetails: { type: String, required: true, trim: true },
    weddingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Wedding', required: true },
    numberOfGuests: { type: Number, required: true, min: 1 }
  },
  { timestamps: true }
);

guestSchema.index({ weddingId: 1, contactDetails: 1 }, { unique: true });

module.exports = mongoose.model('Guest', guestSchema);
