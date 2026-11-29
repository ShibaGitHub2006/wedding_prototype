const express = require('express');
const Guest = require('../models/Guest');
const Wedding = require('../models/Wedding');
const { authenticate, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, authorizeRoles('Event Organizer'), async (req, res) => {
  try {
    const filter = req.query.weddingId ? { weddingId: req.query.weddingId } : {};
    const guests = await Guest.find(filter)
      .populate('weddingId', 'weddingName')
      .sort({ createdAt: -1 });
    return res.json(guests);
  } catch (err) {
    return res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', authenticate, authorizeRoles('Event Organizer'), async (req, res) => {
  try {
    const { guestName, contactDetails, weddingId, numberOfGuests } = req.body;
    const count = Number(numberOfGuests);

    if (
      !guestName ||
      !String(guestName).trim() ||
      !contactDetails ||
      !String(contactDetails).trim() ||
      !weddingId ||
      Number.isNaN(count) ||
      count < 1
    ) {
      return res.status(400).json({ error: 'Invalid guest details' });
    }

    const wedding = await Wedding.findById(weddingId);
    if (!wedding) {
      return res.status(400).json({ error: 'Invalid guest details' });
    }

    const guest = await Guest.create({
      guestName: String(guestName).trim(),
      contactDetails: String(contactDetails).trim(),
      weddingId,
      numberOfGuests: count
    });

    const populated = await guest.populate('weddingId', 'weddingName');
    return res.status(201).json(populated);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Guest already exists' });
    }
    return res.status(400).json({ error: 'Invalid guest details' });
  }
});

router.put('/:id', authenticate, authorizeRoles('Event Organizer'), async (req, res) => {
  try {
    const { guestName, contactDetails, weddingId, numberOfGuests } = req.body;
    const count = Number(numberOfGuests);

    if (
      !guestName ||
      !String(guestName).trim() ||
      !contactDetails ||
      !String(contactDetails).trim() ||
      !weddingId ||
      Number.isNaN(count) ||
      count < 1
    ) {
      return res.status(400).json({ error: 'Invalid guest details' });
    }

    const updated = await Guest.findByIdAndUpdate(
      req.params.id,
      {
        guestName: String(guestName).trim(),
        contactDetails: String(contactDetails).trim(),
        weddingId,
        numberOfGuests: count
      },
      { new: true, runValidators: true }
    ).populate('weddingId', 'weddingName');

    if (!updated) {
      return res.status(404).json({ error: 'Guest not found' });
    }
    return res.json(updated);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Guest already exists' });
    }
    return res.status(400).json({ error: 'Invalid guest details' });
  }
});

router.delete('/:id', authenticate, authorizeRoles('Event Organizer'), async (req, res) => {
  try {
    const deleted = await Guest.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Guest not found' });
    }
    return res.json({ message: 'Guest deleted' });
  } catch (err) {
    return res.status(400).json({ error: 'Invalid guest details' });
  }
});

module.exports = router;
