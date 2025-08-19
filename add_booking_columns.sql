-- Add missing columns to the bookings table
-- Run this in your Supabase dashboard SQL editor

-- Add total_price column for booking total amount
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS total_price DECIMAL(10,2) DEFAULT 0.00;

-- Verify the current bookings table structure
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'bookings' 
ORDER BY ordinal_position;

-- Update existing bookings with a default total_price if needed
UPDATE bookings 
SET total_price = 0.00 
WHERE total_price IS NULL; 