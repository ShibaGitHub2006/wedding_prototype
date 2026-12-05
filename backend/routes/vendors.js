const express = require('express');
const Vendor = require('../models/Vendor');
const Wedding = require('../models/Wedding');
const Payment = require('../models/Payment');
const { authenticate, authorizeRoles } = require('../middleware/auth');

const router = express.Router();
const VALID_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function validateVendorFields(body, fallbackStatus = null) {
  const { weddingId, vendorName, serviceType, contactDetails, charges, status } = body;
  const parsedCharges = Number(charges);
  const finalStatus = status || fallbackStatus;

  if (
    !weddingId ||
    !vendorName ||
    !String(vendorName).trim() ||
    !serviceType ||
    !String(serviceType).trim() ||
    !contactDetails ||
    !String(contactDetails).trim() ||
    Number.isNaN(parsedCharges) ||
    parsedCharges < 0 ||
    !VALID_STATUSES.includes(finalStatus)
  ) {
    return { error: 'Invalid vendor details' };
  }

  const wedding = await Wedding.findById(weddingId);
  if (!wedding) {
    return { error: 'Invalid vendor details' };
  }

  return {
    data: {
      weddingId,
      vendorName: String(vendorName).trim(),
      serviceType: String(serviceType).trim(),
      contactDetails: String(contactDetails).trim(),
      charges: parsedCharges,
      status: finalStatus
    }
  };
}

router.get('/', authenticate, authorizeRoles('Event Organizer', 'Vendor'), async (req, res) => {
  try {
    if (req.user.role === 'Vendor') {
      const matchers = [];
      if (req.user.email) {
        matchers.push({ contactDetails: { $regex: `^${escapeRegex(req.user.email)}$`, $options: 'i' } });
      }
      if (req.user.phone) {
        matchers.push({ contactDetails: { $regex: `^${escapeRegex(req.user.phone)}$`, $options: 'i' } });
      }

      const vendors = matchers.length
        ? await Vendor.find({ $or: matchers })
            .populate('weddingId', 'weddingName')
            .sort({ createdAt: -1 })
        : [];
      const vendorIds = vendors.map((v) => v._id);
      const payments = vendorIds.length
        ? await Payment.find({ vendorId: { $in: vendorIds } })
            .populate('weddingId', 'weddingName')
            .populate('vendorId', 'vendorName')
            .sort({ createdAt: -1 })
        : [];

      const vendorsWithBalances = vendors.map((v) => {
        const vendorIdStr = String(v._id);
        const vendorWeddingIdStr = v.weddingId ? String(v.weddingId._id || v.weddingId) : null;
        const amountReceived = payments
          .filter((p) => {
            const pVendorId = p.vendorId ? String(p.vendorId._id || p.vendorId) : null;
            const pWeddingId = p.weddingId ? String(p.weddingId._id || p.weddingId) : null;
            if (pVendorId !== vendorIdStr) return false;
            if (vendorWeddingIdStr && pWeddingId && pWeddingId !== vendorWeddingIdStr) return false;
            return true;
          })
          .reduce((sum, p) => sum + Number(p.amount || 0), 0);

        const dueAmount = Math.max(0, Number(v.charges || 0) - amountReceived);
        return {
          ...v.toObject(),
          amountReceived,
          dueAmount
        };
      });

      return res.json({ vendors: vendorsWithBalances, payments });
    }

    const filter = req.query.weddingId ? { weddingId: req.query.weddingId } : {};
    const vendors = await Vendor.find(filter)
      .populate('weddingId', 'weddingName')
      .sort({ createdAt: -1 });
    return res.json({ vendors, payments: [] });
  } catch (err) {
    return res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', authenticate, authorizeRoles('Event Organizer'), async (req, res) => {
  try {
    const result = await validateVendorFields(req.body, 'Pending');
    if (result.error) {
      return res.status(400).json({ error: result.error });
    }

    const vendor = await Vendor.create(result.data);
    const populated = await vendor.populate('weddingId', 'weddingName');
    return res.status(201).json(populated);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Vendor already exists' });
    }
    return res.status(400).json({ error: 'Invalid vendor details' });
  }
});

router.put('/:id', authenticate, authorizeRoles('Event Organizer'), async (req, res) => {
  try {
    const result = await validateVendorFields(req.body);
    if (result.error) {
      return res.status(400).json({ error: result.error });
    }

    const updated = await Vendor.findByIdAndUpdate(req.params.id, result.data, {
      new: true,
      runValidators: true
    }).populate('weddingId', 'weddingName');

    if (!updated) {
      return res.status(404).json({ error: 'Vendor not found' });
    }
    return res.json(updated);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Vendor already exists' });
    }
    return res.status(400).json({ error: 'Invalid vendor details' });
  }
});

module.exports = router;
