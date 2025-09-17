/*
  # Add company and LinkedIn columns

  1. Changes
    - Add company column to users table
    - Add linkedin column for social profile
    - Make both columns optional
  
  2. Security
    - No changes to RLS policies
    - Maintains existing security model
*/

-- Add new columns if they don't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'company'
  ) THEN
    ALTER TABLE users ADD COLUMN company TEXT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'linkedin'
  ) THEN
    ALTER TABLE users ADD COLUMN linkedin TEXT;
  END IF;
END $$;