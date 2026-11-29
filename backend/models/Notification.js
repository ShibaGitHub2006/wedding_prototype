const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    guestId: { type: mongoose.Schema.Types.ObjectId, ref: 'Guest', required: true },
    notificationType: {
      type: String,
      required: true,
      enum: ['Invitation', 'Event Update']
    },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      required: true,
      enum: ['Delivered', 'Failed'],
      default: 'Delivered'
    },
    sentAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
