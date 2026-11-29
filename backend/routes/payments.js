const express = require('express');
const Payment = require('../models/Payment');
const Wedding = require('../models/Wedding');
const { authenticate, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, authorizeRoles('Event Organizer'), async (req, res) => {
  try {
    const { weddingId } = req.query;
    const filter = weddingId ? { weddingId } : {};

    const payments = await Payment.find(filter)
      .populate('weddingId', 'weddingName totalBudget')
      .populate('vendorId', 'vendorName serviceType')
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
    const { weddingId, expenseType, vendorId, amount, paymentDetails } = req.body;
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

    const wedding = await Wedding.findById(weddingId);
    if (!wedding) {
      return res.status(400).json({ error: 'Invalid payment details' });
    }

    const existingPayments = await Payment.find({ weddingId });
    const currentSpent = existingPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
    if (currentSpent + parsedAmount > wedding.totalBudget) {
      return res.status(400).json({ error: 'Amount exceeds available budget' });
    }

    const payment = await Payment.create({
      weddingId,
      expenseType: String(expenseType).trim(),
      vendorId: vendorId || null,
      amount: parsedAmount,
      paymentDetails: String(paymentDetails).trim()
    });

    const populated = await Payment.findById(payment._id)
      .populate('weddingId', 'weddingName totalBudget')
      .populate('vendorId', 'vendorName serviceType');

    return res.status(201).json(populated);
  } catch (err) {
    return res.status(400).json({ error: 'Invalid payment details' });
  }
});

module.exports = router;
