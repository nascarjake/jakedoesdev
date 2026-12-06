-- Publish the two new games and upgrade the archived Daho listing in place.
INSERT INTO games (id, sort_order, title, genre, tagline, description, cover_url, cover_alt, play_url, video_type, video_url, video_external_url, case_study_url, availability, published, featured, version) VALUES
  ('im-tired', (SELECT COALESCE(MIN(sort_order),0)-3 FROM games WHERE id NOT IN ('im-tired','daho','bridge-builder')), 'I''m Tired', 'Physics sandbox', 'One push. How far can you roll?', 'You’re an empty rubber tire at the top of a mountain. Give it one push and see how far the terrain takes you.', 'https://goosegames.dev/arcade/im-tired-spawn-cover.webp', 'Official I''m Tired box art', 'https://www.spawn.co/@theflying314/i-m-tired', 'mp4', 'https://goosegames.dev/arcade/videos/im-tired.mp4', 'https://goosegames.dev/arcade/videos/im-tired.mp4', NULL, 'playable', 1, 0, 1),
  ('daho', (SELECT COALESCE(MIN(sort_order),0)-2 FROM games WHERE id NOT IN ('im-tired','daho','bridge-builder')), 'Daho', 'Strategy board game', 'Place a tile. Start a chain reaction.', 'Place a numbered tile beside your rival’s. Lower adjacent tiles flip to your side and can capture others in turn.', 'https://goosegames.dev/arcade/daho-spawn-cover.webp', 'Official Daho box art', 'https://www.spawn.co/@theflying314/daho', 'mp4', 'https://goosegames.dev/arcade/videos/daho.mp4', 'https://goosegames.dev/arcade/videos/daho.mp4', '/universe/#daho', 'playable', 1, 0, 1),
  ('bridge-builder', (SELECT COALESCE(MIN(sort_order),0)-1 FROM games WHERE id NOT IN ('im-tired','daho','bridge-builder')), 'Bridge Builder', 'Engineering sandbox', 'Build it, test it, fix what snaps.', 'Draw a toy bridge and send a truck across it. See exactly what broke, change the design, and try again.', 'https://goosegames.dev/arcade/bridge-builder-spawn-cover.webp', 'Official Bridge Builder box art', 'https://www.spawn.co/@theflying314/bridge-builder', 'mp4', 'https://goosegames.dev/arcade/videos/bridge-builder.mp4', 'https://goosegames.dev/arcade/videos/bridge-builder.mp4', NULL, 'playable', 1, 0, 1)
ON CONFLICT(id) DO UPDATE SET
  sort_order = excluded.sort_order,
  title = excluded.title,
  genre = excluded.genre,
  tagline = excluded.tagline,
  description = excluded.description,
  cover_url = excluded.cover_url,
  cover_alt = excluded.cover_alt,
  play_url = excluded.play_url,
  video_type = excluded.video_type,
  video_url = excluded.video_url,
  video_external_url = excluded.video_external_url,
  availability = excluded.availability,
  published = excluded.published,
  version = games.version + 1, updated_at = CURRENT_TIMESTAMP
WHERE games.id = 'daho' AND games.archived_at IS NULL AND games.availability = 'archive' AND (games.play_url IS NULL OR games.play_url = '');
