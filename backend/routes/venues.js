const express = require('express');
const Venue = require('../models/Venue');
const { authenticate, authorizeRoles } = require('../middleware/auth');

const router = express.Router();
const VALID_AVAILABILITY = ['Available', 'Unavailable'];

router.get('/', authenticate, authorizeRoles('Admin', 'Event Organizer'), async (req, res) => {
  try {
    const venues = await Venue.find().sort({ createdAt: -1 });
    return res.json(venues);
  } catch (err) {
    return res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', authenticate, authorizeRoles('Event Organizer'), async (req, res) => {
  try {
    const { venueName, location, capacity, availability, price } = req.body;
    const parsedCapacity = Number(capacity);
    const parsedPrice = Number(price);
    const finalAvailability = availability || 'Available';

    if (
      !venueName ||
      !String(venueName).trim() ||
      !location ||
      !String(location).trim() ||
      Number.isNaN(parsedCapacity) ||
      parsedCapacity < 1 ||
      Number.isNaN(parsedPrice) ||
      parsedPrice < 0 ||
      !VALID_AVAILABILITY.includes(finalAvailability)
    ) {
      return res.status(400).json({ error: 'Invalid venue details' });
    }

    const venue = await Venue.create({
      venueName: String(venueName).trim(),
      location: String(location).trim(),
      capacity: parsedCapacity,
      availability: finalAvailability,
      price: parsedPrice
    });

    return res.status(201).json(venue);
  } catch (err) {
    return res.status(400).json({ error: 'Invalid venue details' });
  }
});

router.put('/:id', authenticate, authorizeRoles('Event Organizer'), async (req, res) => {
  try {
    const { venueName, location, capacity, availability, price } = req.body;
    const parsedCapacity = Number(capacity);
    const parsedPrice = Number(price);

    if (
      !venueName ||
      !String(venueName).trim() ||
      !location ||
      !String(location).trim() ||
      Number.isNaN(parsedCapacity) ||
      parsedCapacity < 1 ||
      Number.isNaN(parsedPrice) ||
      parsedPrice < 0 ||
      !VALID_AVAILABILITY.includes(availability)
    ) {
      return res.status(400).json({ error: 'Invalid venue details' });
    }

    const updated = await Venue.findByIdAndUpdate(
      req.params.id,
      {
        venueName: String(venueName).trim(),
        location: String(location).trim(),
        capacity: parsedCapacity,
        availability,
        price: parsedPrice
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Venue not found' });
    }
    return res.json(updated);
  } catch (err) {
    return res.status(400).json({ error: 'Invalid venue details' });
  }
});

module.exports = router;
