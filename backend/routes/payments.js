const express = require('express');
const Payment = require('../models/Payment');
const Wedding = require('../models/Wedding');
const Vendor = require('../models/Vendor');
const Venue = require('../models/Venue');
const { authenticate, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, authorizeRoles('Event Organizer'), async (req, res) => {
  try {
    const { weddingId } = req.query;
    const filter = weddingId ? { weddingId } : {};

    const payments = await Payment.find(filter)
      .populate('weddingId', 'weddingName totalBudget')
      .populate('vendorId', 'vendorName serviceType')
      .populate('venueId', 'venueName price')
      .sort({ createdAt: -1 });

    let totalBudget = 0;
    if (weddingId) {
      const wedding = await Wedding.findById(weddingId);
      totalBudget = wedding ? wedding.totalBudget : 0;
    } else {
      const weddings = await Wedding.find();
      totalBudget = weddings.reduce((sum, w) => sum + Number(w.totalBudget || 0), 0);
    }

    const totalSpent = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const remainingBudget = totalBudget - totalSpent;

    return res.json({
      payments,
      summary: { totalBudget, totalSpent, remainingBudget }
    });
  } catch (err) {
    return res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', authenticate, authorizeRoles('Event Organizer'), async (req, res) => {
  try {
    const { weddingId, expenseType, vendorId, venueId, amount, paymentDetails } = req.body;
    const parsedAmount = Number(amount);

    if (
      !weddingId ||
      !expenseType ||
      !String(expenseType).trim() ||
      Number.isNaN(parsedAmount) ||
      parsedAmount <= 0 ||
      !paymentDetails ||
      !String(paymentDetails).trim()
    ) {
      return res.status(400).json({ error: 'Invalid payment details' });
    }

    if (!vendorId && !venueId) {
      return res.status(400).json({ error: 'Please select an unpaid vendor or venue.' });
    }

    const wedding = await Wedding.findById(weddingId);
    if (!wedding) {
      return res.status(400).json({ error: 'Invalid payment details' });
    }

    const existingPayments = await Payment.find({ weddingId });
    const currentSpent = existingPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
    if (currentSpent + parsedAmount > wedding.totalBudget) {
      return res.status(400).json({ error: 'Amount exceeds available budget' });
    }

    if (vendorId) {
      const vendor = await Vendor.findById(vendorId);
      if (!vendor) {
        return res.status(400).json({ error: 'Invalid payment details' });
      }
      if (String(vendor.weddingId) !== String(weddingId)) {
        return res.status(400).json({ error: 'Selected vendor does not belong to this wedding.' });
      }
      const alreadyPaid = existingPayments
        .filter((p) => p.vendorId && p.vendorId.toString() === String(vendorId))
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);

      if (alreadyPaid >= vendor.charges) {
        return res.status(400).json({ error: 'This vendor is already fully paid for this wedding.' });
      }
      if (alreadyPaid + parsedAmount > vendor.charges) {
        return res.status(400).json({ error: 'Amount exceeds remaining balance for this vendor.' });
      }
    }

    if (venueId) {
      const venue = await Venue.findById(venueId);
      if (
        !venue ||
        String(venue.venueName).trim().toLowerCase() !== String(wedding.venue || '').trim().toLowerCase()
      ) {
        return res.status(400).json({ error: 'Invalid payment details' });
      }
      const alreadyPaid = existingPayments
        .filter((p) => p.venueId && p.venueId.toString() === String(venueId))
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);

      if (alreadyPaid >= venue.price) {
        return res.status(400).json({ error: 'This venue is already fully paid for this wedding.' });
      }
      if (alreadyPaid + parsedAmount > venue.price) {
        return res.status(400).json({ error: 'Amount exceeds remaining balance for this venue.' });
      }
    }

    const payment = await Payment.create({
      weddingId,
      expenseType: String(expenseType).trim(),
      vendorId: vendorId || null,
      venueId: venueId || null,
      amount: parsedAmount,
      paymentDetails: String(paymentDetails).trim()
    });

    const populated = await Payment.findById(payment._id)
      .populate('weddingId', 'weddingName totalBudget')
      .populate('vendorId', 'vendorName serviceType')
      .populate('venueId', 'venueName price');

    return res.status(201).json(populated);
  } catch (err) {
    return res.status(400).json({ error: 'Invalid payment details' });
  }
});

module.exports = router;
