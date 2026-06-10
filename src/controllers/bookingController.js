const { v4: uuidv4 } = require('uuid');

class BookingController {
  constructor(db) {
    this.db = db;
  }

  async createBooking(req, res) {
    const userId = req.headers['x-user-id'];
    const { venue_id, slot_date, slot_time } = req.body;

    // 1. Validation
    if (!userId) return res.status(401).json({ error: 'Unauthorized: Missing X-User-Id header' });
    if (!venue_id || !slot_date || !slot_time) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
      const bookingId = uuidv4();

      // 2. Attempt Insertion (Atomic operation guarded by unique constraint)
      await this.db.run(
        `INSERT INTO bookings (id, venue_id, user_id, slot_date, slot_time) VALUES (?, ?, ?, ?, ?)`,
        [bookingId, venue_id, userId, slot_date, slot_time]
      );

      return res.status(201).json({
        message: 'Booking confirmed successfully',
        booking: { id: bookingId, venue_id, slot_date, slot_time, user_id: userId }
      });

    } catch (error) {
      // 3. Catch Concurrency Collision
      if (error.message.includes('UNIQUE constraint failed')) {
        return res.status(409).json({
          error: 'Slot Already Taken',
          message: 'This slot was booked by another user a fraction of a second ago.'
        });
      }
      return res.status(500).json({ error: 'Internal server error', details: error.message });
    }
  }

  async getUserBookings(req, res) {
    const userId = req.params.id;
    try {
      const bookings = await this.db.all(
        `SELECT b.*, v.name as venue_name, v.type as venue_type
         FROM bookings b
         JOIN venues v ON b.venue_id = v.id
         WHERE b.user_id = ?
         ORDER BY b.slot_date ASC, b.slot_time ASC`,
        [userId]
      );
      return res.status(200).json(bookings);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  async cancelBooking(req, res) {
    const bookingId = req.params.id;
    const userId = req.headers['x-user-id'];

    try {
      const booking = await this.db.get('SELECT * FROM bookings WHERE id = ?', [bookingId]);
      if (!booking) return res.status(404).json({ error: 'Booking not found' });
      if (booking.user_id !== userId) return res.status(403).json({ error: 'Forbidden' });

      await this.db.run('DELETE FROM bookings WHERE id = ?', [bookingId]);
      return res.status(200).json({ message: 'Booking canceled successfully' });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
}

module.exports = BookingController;