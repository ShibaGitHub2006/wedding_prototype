const express = require('express');
const Schedule = require('../models/Schedule');
const Wedding = require('../models/Wedding');
const Venue = require('../models/Venue');
const { authenticate, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function validateScheduleFields(body, excludeId = null) {
  const { weddingId, eventName, date, time, venue, description } = body;
  const trimmedEvent = eventName ? String(eventName).trim() : '';
  const trimmedDate = date ? String(date).trim() : '';
  const trimmedTime = time ? String(time).trim() : '';
  const trimmedVenue = venue ? String(venue).trim() : '';

  if (!weddingId || !trimmedEvent || !trimmedDate || !trimmedTime || !trimmedVenue) {
    return { error: 'Invalid schedule details' };
  }

  const wedding = await Wedding.findById(weddingId);
  if (
    !wedding ||
    trimmedDate !== String(wedding.weddingDate || '').trim() ||
    trimmedVenue.toLowerCase() !== String(wedding.venue || '').trim().toLowerCase()
  ) {
    return { error: 'Invalid wedding details' };
  }

  const matchedVenue = await Venue.findOne({
    venueName: { $regex: `^${escapeRegex(trimmedVenue)}$`, $options: 'i' }
  });
  if (matchedVenue && matchedVenue.availability === 'Unavailable') {
    return { error: 'Venue unavailable' };
  }

  const conflictQuery = { date: trimmedDate, time: trimmedTime, venue: trimmedVenue };
  if (excludeId) {
    conflictQuery._id = { $ne: excludeId };
  }
  const conflict = await Schedule.findOne(conflictQuery);
  if (conflict) {
    return { error: 'Time or venue conflict' };
  }

  return {
    data: {
      weddingId,
      eventName: trimmedEvent,
      date: trimmedDate,
      time: trimmedTime,
      venue: trimmedVenue,
      description: description ? String(description).trim() : ''
    }
  };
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
    const result = await validateScheduleFields(req.body);
    if (result.error) {
      return res.status(400).json({ error: result.error });
    }

    const schedule = await Schedule.create(result.data);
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
    const result = await validateScheduleFields(req.body, req.params.id);
    if (result.error) {
      return res.status(400).json({ error: result.error });
    }

    const updated = await Schedule.findByIdAndUpdate(req.params.id, result.data, {
      new: true,
      runValidators: true
    }).populate('weddingId', 'weddingName');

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
