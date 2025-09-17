/*
  # Add username column derived from name

  1. Changes
    - Add username column to users table
    - Populate username by converting name to lowercase and removing spaces/parentheses
    - Make username required and unique
  
  2. Security
    - No changes to RLS policies needed
    - Username will be used for authentication
*/

-- Add username column
ALTER TABLE users ADD COLUMN username text;

-- Function to clean name into username format
CREATE OR REPLACE FUNCTION clean_name_to_username(name text)
RETURNS text AS $$
BEGIN
  -- Convert to lowercase, remove parentheses and content within them,
  -- then remove all spaces and special characters
  RETURN lower(
    regexp_replace(
      regexp_replace(
        name,
        '\s*\([^)]*\)',  -- Remove parentheses and their contents
        ''
      ),
      '[^a-zA-Z0-9]',    -- Remove all non-alphanumeric characters
      ''
    )
  );
END;
$$ LANGUAGE plpgsql;

-- Update existing rows to populate username
UPDATE users
SET username = clean_name_to_username(name);

-- Make username required and unique
ALTER TABLE users 
  ALTER COLUMN username SET NOT NULL,
  ADD CONSTRAINT users_username_key UNIQUE (username);

-- Drop the function as it's no longer needed
DROP FUNCTION clean_name_to_username;