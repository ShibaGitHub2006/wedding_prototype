const express = require('express');
const Wedding = require('../models/Wedding');
const Venue = require('../models/Venue');
const { authenticate, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

router.get('/', authenticate, authorizeRoles('Admin', 'Event Organizer'), async (req, res) => {
  try {
    const weddings = await Wedding.find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    return res.json(weddings);
  } catch (err) {
    return res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', authenticate, authorizeRoles('Admin', 'Event Organizer'), async (req, res) => {
  try {
    const { weddingName, weddingDate, venue, description, totalBudget } = req.body;
    const parsedBudget = Number(totalBudget);

    if (
      !weddingName ||
      !String(weddingName).trim() ||
      !weddingDate ||
      !String(weddingDate).trim() ||
      !venue ||
      !String(venue).trim() ||
      Number.isNaN(parsedBudget) ||
      parsedBudget <= 0
    ) {
      return res.status(400).json({ error: 'Missing or invalid wedding details' });
    }

    const trimmedVenue = String(venue).trim();
    const trimmedDate = String(weddingDate).trim();

    const matchedVenue = await Venue.findOne({
      venueName: { $regex: `^${escapeRegex(trimmedVenue)}$`, $options: 'i' }
    });
    if (matchedVenue && matchedVenue.availability === 'Unavailable') {
      return res.status(400).json({ error: 'Venue unavailable' });
    }

    const existingBooking = await Wedding.findOne({
      weddingDate: trimmedDate,
      venue: { $regex: `^${escapeRegex(trimmedVenue)}$`, $options: 'i' }
    });
    if (existingBooking) {
      return res.status(400).json({
        error: 'Venue is already booked for another wedding on this date.'
      });
    }

    const wedding = await Wedding.create({
      weddingName: String(weddingName).trim(),
      weddingDate: trimmedDate,
      venue: trimmedVenue,
      description: description ? String(description).trim() : '',
      totalBudget: parsedBudget,
      createdBy: req.user.id
    });

    return res.status(201).json(wedding);
  } catch (err) {
    return res.status(400).json({ error: 'Missing or invalid wedding details' });
  }
});

module.exports = router;
