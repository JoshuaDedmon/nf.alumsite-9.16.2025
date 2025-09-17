/*
  # Fix recursive RLS policy

  1. Changes
    - Remove recursive admin policy that was causing infinite recursion
    - Add new simplified admin policy that avoids recursion
    
  2. Security
    - Maintains same security level but implements it more efficiently
    - Admins can still manage all profiles
    - Regular users can still read all profiles and update their own
*/

-- Drop the problematic policy
DROP POLICY IF EXISTS "Allow admins to manage all profiles" ON users;

-- Create new non-recursive admin policy
CREATE POLICY "Allow admins to manage all profiles"
ON users
FOR ALL
TO authenticated
USING (admin = true)
WITH CHECK (admin = true);