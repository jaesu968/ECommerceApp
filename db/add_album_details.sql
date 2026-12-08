-- use ALTER TABLE to add the columns for album details
-- one update per album
ALTER TABLE albums
    ADD COLUMN IF NOT EXISTS description text,
    ADD COLUMN IF NOT EXISTS image_url varchar(255);
UPDATE albums
SET description = 'Jazz for those easy listening nights, with acoustic guitars and steady rhythm.', image_url = '/covers/accra-nights.jpg'
WHERE name = 'Accra Nights';
UPDATE albums
SET description = 'Light easy listening music for studying or chilling at home.', image_url = '/covers/blue-hour.jpg'
WHERE name = 'Blue Hour';
UPDATE albums
SET description = 'A folk anthem on every track with great use of electric guitar and drums to keep you awake on the road.', image_url = '/covers/long-way-from-home.jpg'
WHERE name = 'Long Way From Home';
UPDATE albums
SET description = 'Retrowave inspired indie-pop for those who love the 80s with synths but modernized.', image_url = '/covers/neon-overpass.jpg'
WHERE name = 'Neon Overpass';
UPDATE albums
SET description = 'Easy-going spanish light rock music. Light use of drums and acoustic guitar is prominent throughout.', image_url = '/covers/recuerdos.jpg'
WHERE name = 'Recuerdos';
UPDATE albums
SET description = 'Psy-Trance music for the psy-trance fan.', image_url = '/covers/signal-decay.jpg'
WHERE name = 'Signal Decay';
UPDATE albums
SET description = 'Rock music that keeps the groove pumping.', image_url = '/covers/slow-static.jpg'
WHERE name = 'Slow Static';
UPDATE albums
SET description = 'Electronic music with some light vocals.', image_url = '/covers/tidal-range.jpg'
WHERE name = 'Tidal Range';