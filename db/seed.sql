-- Sample catalog data for local development.
-- TRUNCATE ... CASCADE also empties cart_items and order_items, so it wipes every cart and order.
-- Run with: psql -d PhysicalCDStore -f db/seed.sql

TRUNCATE songs, albums, artist_band RESTART IDENTITY CASCADE;


INSERT INTO artist_band (name, genre) VALUES
  ('The Midnight Signal', 'Rock'),
  ('Ana Vasquez', 'Jazz'),
  ('Glass Harbor', 'Electronic'),
  ('Rustbelt Choir', 'Folk'),
  ('Kofi Mensah Quartet', 'Jazz');

-- Look artists up by name so this does not depend on generated id values
INSERT INTO albums (name, genre, price, artist_band_id, description, image_url) VALUES
  ('Neon Overpass',      'Rock',       14.99, (SELECT id FROM artist_band WHERE name = 'The Midnight Signal'),
  'Retrowave inspired indie-pop for those who love the 80s with synths but modernized.',
  '/covers/neon-overpass.jpg'),
  ('Slow Static',        'Rock',       12.50, (SELECT id FROM artist_band WHERE name = 'The Midnight Signal'),
  'Rock music that keeps the groove pumping.',
  '/covers/slow-static.jpg' ),
  ('Blue Hour',          'Jazz',       18.00, (SELECT id FROM artist_band WHERE name = 'Ana Vasquez'),
  'Light easy listening music for studying or chilling at home.',
  '/covers/blue-hour.jpg'),
  ('Recuerdos',          'Jazz',       16.75, (SELECT id FROM artist_band WHERE name = 'Ana Vasquez'),
  'Easy-going spanish light rock music. Light use of drums and acoustic guitar is prominent throughout.',
  '/covers/recuerdos.jpg'),
  ('Tidal Range',        'Electronic', 11.99, (SELECT id FROM artist_band WHERE name = 'Glass Harbor'),
  'Electronic music with some light vocals.',
  '/covers/tidal-range.jpg'),
  ('Signal Decay',       'Electronic',  9.99, (SELECT id FROM artist_band WHERE name = 'Glass Harbor'),
  'Psy-Trance music for the psy-trance fan.',
  '/covers/signal-decay.jpg'),
  ('Long Way From Home', 'Folk',       13.25, (SELECT id FROM artist_band WHERE name = 'Rustbelt Choir'),
  'A folk anthem on every track with great use of electric guitar and drums to keep you awake on the road.',
  '/covers/long-way-from-home.jpg'),
  ('Accra Nights',       'Jazz',       19.99, (SELECT id FROM artist_band WHERE name = 'Kofi Mensah Quartet'),
  'Jazz for those easy listening nights, with acoustic guitars and steady rhythm.',
  '/covers/accra-nights.jpg');

INSERT INTO songs (name, album_id) VALUES
  ('Headlights',      (SELECT id FROM albums WHERE name = 'Neon Overpass')),
  ('Overpass',        (SELECT id FROM albums WHERE name = 'Neon Overpass')),
  ('Four Lanes East', (SELECT id FROM albums WHERE name = 'Neon Overpass')),
  ('Carrier Wave',    (SELECT id FROM albums WHERE name = 'Slow Static')),
  ('Blue Hour',       (SELECT id FROM albums WHERE name = 'Blue Hour')),
  ('Second Set',      (SELECT id FROM albums WHERE name = 'Blue Hour')),
  ('Marea',           (SELECT id FROM albums WHERE name = 'Recuerdos')),
  ('Ebb',             (SELECT id FROM albums WHERE name = 'Tidal Range')),
  ('Spring Tide',     (SELECT id FROM albums WHERE name = 'Tidal Range')),
  ('Porch Light',     (SELECT id FROM albums WHERE name = 'Long Way From Home')),
  ('Highlife',        (SELECT id FROM albums WHERE name = 'Accra Nights'));
