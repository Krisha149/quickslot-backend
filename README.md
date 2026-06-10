
---

# QuickSlot Backend

Concurrency-safe REST API for sports slot booking system.  
Built with **Node.js**, **Express**, and **SQLite**.

## Features

- List venues
- Get daily slots (6 AM – 10 PM) for a venue
- Book a slot with **double-booking prevention** (SQLite `UNIQUE` constraint)
- View user bookings
- Cancel a booking
- Ready for Railway / Render / Heroku deployment

## Tech Stack

| Layer       | Technology                     |
|-------------|--------------------------------|
| Runtime     | Node.js 18+                    |
| Framework   | Express.js                     |
| Database    | SQLite (lightweight, file‑based) |
| Concurrency | Database‑level `UNIQUE(venue_id, slot_date, slot_time)` |

## Getting Started

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd quickslot-backend
npm install
```

### 2. Run Locally

```bash
npm start
```

Server will start on `http://localhost:3000` (or `PORT` env variable).

### 3. Seed Data (automatic)

On first run, the database file `database.db` is created and seeded with 4 sample venues.

## API Endpoints

| Method | Endpoint                         | Description                               | Headers / Body                                      |
|--------|----------------------------------|-------------------------------------------|-----------------------------------------------------|
| GET    | `/venues`                        | List all venues                           | –                                                   |
| GET    | `/venues/:id/slots?date=YYYY-MM-DD` | Get slots for a venue + date           | –                                                   |
| POST   | `/bookings`                      | Book a slot                               | `X-User-Id` header, body: `{venue_id, slot_date, slot_time}` |
| GET    | `/users/:id/bookings`            | Get all bookings of a user                | –                                                   |
| DELETE | `/bookings/:id`                  | Cancel a booking                          | `X-User-Id` header                                  |

### Example Requests

**Book a slot**
```bash
curl -X POST http://localhost:3000/bookings \
  -H "X-User-Id: user123" \
  -H "Content-Type: application/json" \
  -d '{"venue_id":"v1","slot_date":"2026-06-20","slot_time":"18:00"}'
```

**Get slots**
```bash
curl "http://localhost:3000/venues/v1/slots?date=2026-06-20"
```

## Concurrency (Double‑Booking) Proof

Two simultaneous bookings for the same `(venue_id, slot_date, slot_time)`:

- **First request** → `201 Created`
- **Second request** → `409 Conflict` with message `Slot already taken`

This is enforced by SQLite's `UNIQUE` constraint on the `bookings` table.  
No additional locks or queues needed.

## Deployment on Railway

1. Push this folder to a GitHub repository.
2. On Railway → New Project → Deploy from GitHub.
3. Add environment variable: `PORT=3000`.
4. (Optional) Create a persistent volume mounted at `/app/data` to keep `database.db`.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT`   | `3000`  | Port the server listens on |

## Project Structure

```
quickslot-backend/
├── src/
│   ├── app.js                 # Express app setup
│   ├── config/
│   │   └── database.js        # SQLite connection & table creation
│   ├── controllers/
│   │   ├── venueController.js
│   │   └── bookingController.js
│   └── routes/
│       └── api.js             # Route definitions
├── package.json
├── .gitignore
└── README.md
```

## License

This project is part of a hiring challenge – for demo use only.

## Author

QuickSlot Team

---
