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