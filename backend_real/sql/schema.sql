-- Schema for prices and hotels
CREATE TABLE IF NOT EXISTS hotels (
  hotel_id TEXT PRIMARY KEY,
  hotel_name TEXT,
  address TEXT,
  is_quinta BOOLEAN DEFAULT FALSE,
  booking_url TEXT
);

CREATE TABLE IF NOT EXISTS prices (
  id SERIAL PRIMARY KEY,
  scraped_at TIMESTAMP WITHOUT TIME ZONE NOT NULL,
  hotel_id TEXT NOT NULL REFERENCES hotels(hotel_id),
  hotel_name TEXT NOT NULL,
  checkin_date DATE NOT NULL,
  checkout_date DATE NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  currency TEXT NOT NULL,
  room_type TEXT,
  board_type TEXT,
  adults INT,
  children INT,
  source_url TEXT,
  source TEXT,
  rate_key TEXT
);

CREATE INDEX IF NOT EXISTS idx_prices_hotel_date ON prices (hotel_id, checkin_date);
CREATE INDEX IF NOT EXISTS idx_prices_checkin ON prices (checkin_date);
CREATE INDEX IF NOT EXISTS idx_prices_scraped_at ON prices (scraped_at);
