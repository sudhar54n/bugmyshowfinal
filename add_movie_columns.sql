-- Add missing movie columns to the movies table
-- Run this in your Supabase dashboard SQL editor

-- Add poster column for movie posters
ALTER TABLE movies 
ADD COLUMN IF NOT EXISTS poster TEXT DEFAULT 'https://via.placeholder.com/300x450?text=No+Poster';

-- Add genre column for movie categories
ALTER TABLE movies 
ADD COLUMN IF NOT EXISTS genre TEXT DEFAULT 'Unknown';

-- Add duration column for movie length in minutes
ALTER TABLE movies 
ADD COLUMN IF NOT EXISTS duration INTEGER DEFAULT 120;

-- Add rating column for movie content rating
ALTER TABLE movies 
ADD COLUMN IF NOT EXISTS rating TEXT DEFAULT 'PG-13';

-- Update existing movies with appropriate values
UPDATE movies 
SET 
  genre = CASE 
    WHEN title = 'Pulp Fiction' THEN 'Crime'
    WHEN title = 'The Dark Knight' THEN 'Action'
    WHEN title = 'Fight Club' THEN 'Drama'
    ELSE 'Unknown'
  END,
  duration = CASE 
    WHEN title = 'Pulp Fiction' THEN 154
    WHEN title = 'The Dark Knight' THEN 152
    WHEN title = 'Fight Club' THEN 139
    ELSE 120
  END,
  rating = CASE 
    WHEN title = 'Pulp Fiction' THEN 'R'
    WHEN title = 'The Dark Knight' THEN 'PG-13'
    WHEN title = 'Fight Club' THEN 'R'
    ELSE 'PG-13'
  END,
  poster = CASE 
    WHEN title = 'Pulp Fiction' THEN '/server/uploads/pulp-fiction-poster.jpg'
    WHEN title = 'The Dark Knight' THEN '/server//uploads/dark-knight-poster.jpg'
    WHEN title = 'Fight Club' THEN '/server/uploads/fight-club-posters.jpg'
    ELSE 'https://via.placeholder.com/300x450?text=No+Poster'
  END
WHERE title IN ('Pulp Fiction', 'The Dark Knight', 'Fight Club');

-- Verify the changes
SELECT id, title, genre, duration, rating, poster FROM movies ORDER BY id; 