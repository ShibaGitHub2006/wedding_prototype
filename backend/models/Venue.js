const mongoose = require('mongoose');

const venueSchema = new mongoose.Schema(
  {
    venueName: { type: String, required: true, unique: true, trim: true },
    location: { type: String, required: true, trim: true },
    capacity: { type: Number, required: true, min: 1 },
    availability: {
      type: String,
      required: true,
      enum: ['Available', 'Unavailable'],
      default: 'Available'
    },
    price: { type: Number, required: true, min: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Venue', venueSchema);
