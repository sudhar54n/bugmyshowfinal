/*
  # Add missing movie fields

  1. Changes
    - Add `poster` column to `movies` table as TEXT
    - Add `genre` column to `movies` table as TEXT
    - Add `duration` column to `movies` table as INTEGER
    - Add `rating` column to `movies` table as TEXT
    - Add `description` column to `movies` table as TEXT if it doesn't exist

  2. Notes
    - These fields are expected by the frontend but missing from the database
    - Default values will be set for existing movies
*/

-- Add poster column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'movies' AND column_name = 'poster'
  ) THEN
    ALTER TABLE movies ADD COLUMN poster TEXT DEFAULT 'https://via.placeholder.com/300x450?text=No+Poster';
  END IF;
END $$;

-- Add genre column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'movies' AND column_name = 'genre'
  ) THEN
    ALTER TABLE movies ADD COLUMN genre TEXT DEFAULT 'Unknown';
  END IF;
END $$;

-- Add duration column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'movies' AND column_name = 'duration'
  ) THEN
    ALTER TABLE movies ADD COLUMN duration INTEGER DEFAULT 120;
  END IF;
END $$;

-- Add rating column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'movies' AND column_name = 'rating'
  ) THEN
    ALTER TABLE movies ADD COLUMN rating TEXT DEFAULT 'PG-13';
  END IF;
END $$;

-- Add description column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'movies' AND column_name = 'description'
  ) THEN
    ALTER TABLE movies ADD COLUMN description TEXT DEFAULT '';
  END IF;
END $$;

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
    WHEN title = 'Pulp Fiction' THEN '/uploads/pulp-fiction-poster.jpg'
    WHEN title = 'The Dark Knight' THEN 'https://via.placeholder.com/300x450?text=The+Dark+Knight'
    WHEN title = 'Fight Club' THEN 'https://via.placeholder.com/300x450?text=Fight+Club'
    ELSE 'https://via.placeholder.com/300x450?text=No+Poster'
  END
WHERE title IN ('Pulp Fiction', 'The Dark Knight', 'Fight Club'); 