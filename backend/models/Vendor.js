const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema(
  {
    vendorName: { type: String, required: true, trim: true },
    serviceType: { type: String, required: true, trim: true },
    contactDetails: { type: String, required: true, trim: true },
    charges: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      required: true,
      enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
      default: 'Pending'
    }
  },
  { timestamps: true }
);

vendorSchema.index({ vendorName: 1, contactDetails: 1 }, { unique: true });

module.exports = mongoose.model('Vendor', vendorSchema);
