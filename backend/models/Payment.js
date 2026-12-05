const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    weddingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Wedding', required: true },
    expenseType: { type: String, required: true, trim: true },
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', default: null },
    venueId: { type: mongoose.Schema.Types.ObjectId, ref: 'Venue', default: null },
    amount: { type: Number, required: true, min: 0.01 },
    paymentDetails: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', paymentSchema);
