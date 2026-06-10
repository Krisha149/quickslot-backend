const express = require('express');
const router = express.Router();

module.exports = function(venueCtrl, bookingCtrl) {
  // Venue Endpoints
  router.get('/venues', (req, res) => venueCtrl.listVenues(req, res));
  router.get('/venues/:id/slots', (req, res) => venueCtrl.getSlots(req, res));

  // Booking Endpoints
  router.post('/bookings', (req, res) => bookingCtrl.createBooking(req, res));
  router.get('/users/:id/bookings', (req, res) => bookingCtrl.getUserBookings(req, res));
  router.delete('/bookings/:id', (req, res) => bookingCtrl.cancelBooking(req, res));

  return router;
};