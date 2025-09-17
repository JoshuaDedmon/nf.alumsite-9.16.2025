/*
  # Add international living status

  1. Changes
    - Add is_international boolean column to users table
    - Set default value to false
    - Make column nullable
  
  2. Security
    - No changes to RLS policies needed
*/

-- Add is_international column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'is_international'
  ) THEN
    ALTER TABLE users ADD COLUMN is_international BOOLEAN DEFAULT false;
  END IF;
END $$;