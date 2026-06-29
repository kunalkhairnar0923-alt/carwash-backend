const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const {
  createBooking,
  getUserBookings,
  getBookingById,
  updateBooking,
  cancelBooking,
} = require('../dataStore');

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { service_id, booking_date, booking_time, notes } = req.body;
    const result = createBooking({
      userId: req.user.id,
      serviceId: service_id,
      bookingDate: booking_date,
      bookingTime: booking_time,
      notes,
    });

    res.status(201).json({
      booking: result.booking,
      confirmationCode: result.confirmationCode,
      message: 'Booking created successfully',
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/', authMiddleware, async (req, res) => {
  try {
    res.json(getUserBookings(req.user.id));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const booking = getBookingById(req.params.id, req.user.id);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const booking = updateBooking(req.params.id, req.user.id, req.body);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    res.json({ booking, message: 'Booking updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const booking = cancelBooking(req.params.id, req.user.id);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
