const express = require('express');
const Schedule = require('../models/Schedule');
const Wedding = require('../models/Wedding');
const Venue = require('../models/Venue');
const { authenticate, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

router.get('/', authenticate, authorizeRoles('Event Organizer'), async (req, res) => {
  try {
    const filter = req.query.weddingId ? { weddingId: req.query.weddingId } : {};
    const schedules = await Schedule.find(filter)
      .populate('weddingId', 'weddingName')
      .sort({ date: 1, time: 1 });
    return res.json(schedules);
  } catch (err) {
    return res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', authenticate, authorizeRoles('Event Organizer'), async (req, res) => {
  try {
    const { weddingId, eventName, date, time, venue, description } = req.body;
    if (
      !weddingId ||
      !eventName ||
      !String(eventName).trim() ||
      !date ||
      !String(date).trim() ||
      !time ||
      !String(time).trim() ||
      !venue ||
      !String(venue).trim()
    ) {
      return res.status(400).json({ error: 'Invalid schedule details' });
    }

    const wedding = await Wedding.findById(weddingId);
    if (!wedding) {
      return res.status(400).json({ error: 'Invalid schedule details' });
    }

    const trimmedVenue = String(venue).trim();
    const matchedVenue = await Venue.findOne({
      venueName: { $regex: `^${escapeRegex(trimmedVenue)}$`, $options: 'i' }
    });
    if (matchedVenue && matchedVenue.availability === 'Unavailable') {
      return res.status(400).json({ error: 'Venue unavailable' });
    }

    const conflict = await Schedule.findOne({
      date: String(date).trim(),
      time: String(time).trim(),
      venue: trimmedVenue
    });
    if (conflict) {
      return res.status(400).json({ error: 'Time or venue conflict' });
    }

    const schedule = await Schedule.create({
      weddingId,
      eventName: String(eventName).trim(),
      date: String(date).trim(),
      time: String(time).trim(),
      venue: trimmedVenue,
      description: description ? String(description).trim() : ''
    });

    const populated = await schedule.populate('weddingId', 'weddingName');
    return res.status(201).json(populated);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Time or venue conflict' });
    }
    return res.status(400).json({ error: 'Invalid schedule details' });
  }
});

router.put('/:id', authenticate, authorizeRoles('Event Organizer'), async (req, res) => {
  try {
    const { weddingId, eventName, date, time, venue, description } = req.body;
    if (
      !weddingId ||
      !eventName ||
      !String(eventName).trim() ||
      !date ||
      !String(date).trim() ||
      !time ||
      !String(time).trim() ||
      !venue ||
      !String(venue).trim()
    ) {
      return res.status(400).json({ error: 'Invalid schedule details' });
    }

    const trimmedVenue = String(venue).trim();
    const matchedVenue = await Venue.findOne({
      venueName: { $regex: `^${escapeRegex(trimmedVenue)}$`, $options: 'i' }
    });
    if (matchedVenue && matchedVenue.availability === 'Unavailable') {
      return res.status(400).json({ error: 'Venue unavailable' });
    }

    const conflict = await Schedule.findOne({
      _id: { $ne: req.params.id },
      date: String(date).trim(),
      time: String(time).trim(),
      venue: trimmedVenue
    });
    if (conflict) {
      return res.status(400).json({ error: 'Time or venue conflict' });
    }

    const updated = await Schedule.findByIdAndUpdate(
      req.params.id,
      {
        weddingId,
        eventName: String(eventName).trim(),
        date: String(date).trim(),
        time: String(time).trim(),
        venue: trimmedVenue,
        description: description ? String(description).trim() : ''
      },
      { new: true, runValidators: true }
    ).populate('weddingId', 'weddingName');

    if (!updated) {
      return res.status(404).json({ error: 'Schedule not found' });
    }
    return res.json(updated);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Time or venue conflict' });
    }
    return res.status(400).json({ error: 'Invalid schedule details' });
  }
});

module.exports = router;
