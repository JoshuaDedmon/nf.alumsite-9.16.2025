/*
  # Add Josh Dedmon user

  1. Changes
    - Add Josh Dedmon user to the users table
    - Ensure username exists and follows format requirements
  
  2. Security
    - No changes to RLS policies
    - Follows existing security model
*/

-- Add Josh Dedmon user if not exists
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM users 
    WHERE username = 'joshdedmon'
  ) THEN
    INSERT INTO users (
      name,
      email,
      city,
      state,
      birthday,
      role,
      username
    ) VALUES (
      'Josh Dedmon',
      'josh.dedmon@example.com',
      'Fort Worth',
      'TX',
      '2025-04-26',
      'Member',
      'joshdedmon'
    );
  END IF;
END $$;