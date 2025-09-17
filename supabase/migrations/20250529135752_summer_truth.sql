/*
  # Make fields optional except name and email

  1. Changes
    - Set default values for existing NULL values
    - Make name and email required
    - Make all other fields optional
    - Preserve existing data
  
  2. Security
    - No changes to RLS policies
    - Maintains data integrity
*/

-- First, update any NULL values to empty strings for required fields
UPDATE users 
SET email = '' 
WHERE email IS NULL;

UPDATE users 
SET name = '' 
WHERE name IS NULL;

-- Now set the NOT NULL constraints and make other fields optional
ALTER TABLE users
  ALTER COLUMN name SET NOT NULL,
  ALTER COLUMN email SET NOT NULL;

-- Ensure other columns are nullable (if they aren't already)
DO $$ 
BEGIN
  ALTER TABLE users ALTER COLUMN city DROP NOT NULL;
  EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$ 
BEGIN
  ALTER TABLE users ALTER COLUMN state DROP NOT NULL;
  EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$ 
BEGIN
  ALTER TABLE users ALTER COLUMN role DROP NOT NULL;
  EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$ 
BEGIN
  ALTER TABLE users ALTER COLUMN company DROP NOT NULL;
  EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$ 
BEGIN
  ALTER TABLE users ALTER COLUMN linkedin DROP NOT NULL;
  EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$ 
BEGIN
  ALTER TABLE users ALTER COLUMN major DROP NOT NULL;
  EXCEPTION WHEN OTHERS THEN NULL;
END $$;