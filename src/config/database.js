const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const path = require('path');

async function setupDatabase() {
  const db = await open({
    filename: path.join(__dirname, '../../database.db'),
    driver: sqlite3.Database
  });

  // Enable foreign keys
  await db.get('PRAGMA foreign_keys = ON');

  // Create Tables
  await db.exec(`
    CREATE TABLE IF NOT EXISTS venues (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      location TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      venue_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      slot_date TEXT NOT NULL, -- YYYY-MM-DD
      slot_time TEXT NOT NULL, -- HH:00
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(venue_id) REFERENCES venues(id),
      UNIQUE(venue_id, slot_date, slot_time) -- CRITICAL: Concurrency Guard
    );
  `);

  // Seed Venues if empty
  const count = await db.get('SELECT COUNT(*) as count FROM venues');
  if (count.count === 0) {
    await db.exec(`
      INSERT INTO venues (id, name, type, location) VALUES
      ('v1', 'Smash Masters Arena', 'Badminton', 'Court A'),
      ('v2', 'Smash Masters Arena', 'Badminton', 'Court B'),
      ('v3', 'Camp Nou Turf', 'Football', 'Ground 1'),
      ('v4', 'Old Trafford Turf', 'Football', 'Ground 2');
    `);
  }

  return db;
}

module.exports = { setupDatabase };