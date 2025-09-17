/*
  # Fix birthday date format

  1. Changes
    - Update Josh Dedmon's birthday to correct ISO format
    - Ensure birthday column is properly typed as DATE
    - Add check constraint for valid dates

  2. Security
    - No changes to RLS policies
    - No data loss - only reformatting existing date
*/

-- First, update the existing date to ISO format
UPDATE users 
SET birthday = '2025-04-26'
WHERE username = 'joshdedmon'
AND birthday = '4/26/2025';

-- Ensure the birthday column is properly typed as DATE
ALTER TABLE users 
ALTER COLUMN birthday TYPE DATE 
USING birthday::DATE;

-- Add a check constraint to ensure dates are valid
ALTER TABLE users 
ADD CONSTRAINT birthday_valid_date_check 
CHECK (birthday IS NULL OR 
       birthday >= '1900-01-01' AND 
       birthday <= '2100-12-31');