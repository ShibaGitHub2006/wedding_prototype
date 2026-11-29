const express = require('express');
const Notification = require('../models/Notification');
const Guest = require('../models/Guest');
const { authenticate, authorizeRoles } = require('../middleware/auth');

const router = express.Router();
const VALID_TYPES = ['Invitation', 'Event Update'];

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

router.get('/', authenticate, authorizeRoles('Event Organizer', 'Guest'), async (req, res) => {
  try {
    if (req.user.role === 'Guest') {
      const matchers = [];
      if (req.user.email) {
        matchers.push({ contactDetails: { $regex: `^${escapeRegex(req.user.email)}$`, $options: 'i' } });
      }
      if (req.user.phone) {
        matchers.push({ contactDetails: { $regex: `^${escapeRegex(req.user.phone)}$`, $options: 'i' } });
      }

      const matchedGuests = matchers.length ? await Guest.find({ $or: matchers }) : [];
      const guestIds = matchedGuests.map((g) => g._id);

      const notifications = guestIds.length
        ? await Notification.find({ guestId: { $in: guestIds } })
            .populate({
              path: 'guestId',
              select: 'guestName contactDetails weddingId',
              populate: { path: 'weddingId', select: 'weddingName weddingDate venue' }
            })
            .sort({ sentAt: -1 })
        : [];

      return res.json(notifications);
    }

    const notifications = await Notification.find()
      .populate({
        path: 'guestId',
        select: 'guestName contactDetails weddingId',
        populate: { path: 'weddingId', select: 'weddingName' }
      })
      .sort({ sentAt: -1 });

    return res.json(notifications);
  } catch (err) {
    return res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', authenticate, authorizeRoles('Event Organizer'), async (req, res) => {
  try {
    const { guestId, notificationType, message, simulateFailure } = req.body;

    if (!guestId) {
      return res.status(400).json({ error: 'Invalid guest' });
    }

    const guest = await Guest.findById(guestId);
    if (!guest) {
      return res.status(400).json({ error: 'Invalid guest' });
    }

    if (!VALID_TYPES.includes(notificationType) || !message || !String(message).trim()) {
      return res.status(400).json({ error: 'Notification failed' });
    }

    const isFailed = Boolean(simulateFailure);
    const notification = await Notification.create({
      guestId,
      notificationType,
      message: String(message).trim(),
      status: isFailed ? 'Failed' : 'Delivered',
      sentAt: new Date()
    });

    const populated = await Notification.findById(notification._id).populate({
      path: 'guestId',
      select: 'guestName contactDetails weddingId',
      populate: { path: 'weddingId', select: 'weddingName' }
    });

    if (isFailed) {
      return res.status(400).json({
        error: 'Notification failed',
        notification: populated
      });
    }

    return res.status(201).json({
      message: 'Invitation or notification delivered successfully.',
      notification: populated
    });
  } catch (err) {
    return res.status(400).json({ error: 'Invalid guest' });
  }
});

module.exports = router;
