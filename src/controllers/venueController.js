class VenueController {
  constructor(db) {
    this.db = db;
  }

  async listVenues(req, res) {
    try {
      const venues = await this.db.all('SELECT * FROM venues');
      return res.status(200).json(venues);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  async getSlots(req, res) {
    const { id } = req.params;
    const { date } = req.query; // YYYY-MM-DD

    if (!date) return res.status(400).json({ error: 'Query parameter date is required' });

    try {
      // Fetch all confirmed bookings for this venue and date
      const bookings = await this.db.all(
        'SELECT slot_time, user_id FROM bookings WHERE venue_id = ? AND slot_date = ?',
        [id, date]
      );

      const bookedSlotsMap = new Map(bookings.map(b => [b.slot_time, b.user_id]));

      // Generate explicit hourly slots from 06:00 to 22:00
      const slots = [];
      for (let hour = 6; hour <= 22; hour++) {
        const timeString = `${hour.toString().padStart(2, '0')}:00`;
        const isBooked = bookedSlotsMap.has(timeString);

        slots.push({
          time: timeString,
          status: isBooked ? 'booked' : 'available',
          booked_by: isBooked ? bookedSlotsMap.get(timeString) : null
        });
      }

      return res.status(200).json({ venue_id: id, date, slots });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
}

module.exports = VenueController;