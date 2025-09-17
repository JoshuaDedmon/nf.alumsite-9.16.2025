/*
  # Add major column and update UI components

  1. Changes
    - Add major column to users table
    - Make major column optional
    - Add sample data for testing
*/

-- Add major column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'major'
  ) THEN
    ALTER TABLE users ADD COLUMN major TEXT;
  END IF;
END $$;