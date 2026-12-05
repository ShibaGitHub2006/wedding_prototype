const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [
        /^\d{10}$/,
        'Invalid phone number: must be exactly 10 digits with no letters or special characters.'
      ]
    },
    role: {
      type: String,
      required: true,
      enum: ['Admin', 'Event Organizer', 'Guest', 'Vendor']
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
