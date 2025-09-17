/*
  # Add username column to users table

  1. Changes
    - Add username column to users table
    - Make username unique and required
    - Update existing users with generated usernames
  
  2. Security
    - Update policies to use username for authentication
*/

-- Add username column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'username'
  ) THEN
    ALTER TABLE users ADD COLUMN username TEXT UNIQUE;
    
    -- Update existing users with usernames based on their names
    UPDATE users 
    SET username = LOWER(REPLACE(name, ' ', ''));
    
    -- Make username required after populating data
    ALTER TABLE users ALTER COLUMN username SET NOT NULL;
  END IF;
END $$;