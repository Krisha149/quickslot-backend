//const express = require('express');
//const cors = require('cors');
//const { setupDatabase } = require('./config/database');
//const VenueController = require('./controllers/venueController');
//const BookingController = require('./controllers/bookingController');
//
//const app = express();
//app.use(cors());
//app.use(express.json());
//
//setupDatabase().then((db) => {
//  const venueCtrl = new VenueController(db);
//  const bookingCtrl = new BookingController(db);
//
//  // Routes
//  app.get('/venues', (req, res) => venueCtrl.listVenues(req, res));
//  app.get('/venues/:id/slots', (req, res) => venueCtrl.getSlots(req, res));
//  app.post('/bookings', (req, res) => bookingCtrl.createBooking(req, res));
//  app.get('/users/:id/bookings', (req, res) => bookingCtrl.getUserBookings(req, res));
//  app.delete('/bookings/:id', (req, res) => bookingCtrl.cancelBooking(req, res));
//
//  const PORT = process.env.PORT || 3000;
//  app.listen(PORT, () => console.log(`QuickSlot Backend engine online on port ${PORT}`));
//});

const express = require('express');
const cors = require('cors');
const { setupDatabase } = require('./config/database');
const VenueController = require('./controllers/venueController');
const BookingController = require('./controllers/bookingController');
const apiRouter = require('./routes/api');

const app = express();
app.use(cors());
app.use(express.json());

setupDatabase().then((db) => {
  // Initialize Controllers with DB dependency
  const venueCtrl = new VenueController(db);
  const bookingCtrl = new BookingController(db);

  // Mount API Routes
  app.use('/', apiRouter(venueCtrl, bookingCtrl));

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, '0.0.0.0' , () => console.log(`🚀 QuickSlot Backend running on port ${PORT}`));
}).catch(err => {
  console.error("Database initialization failed:", err);
});