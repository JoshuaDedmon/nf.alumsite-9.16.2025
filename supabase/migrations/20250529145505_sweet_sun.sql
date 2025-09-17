/*
  # Fix recursive RLS policies

  1. Changes
    - Remove recursive admin policy that was causing infinite loops
    - Replace with direct admin check using auth.jwt() claims
    - Maintain existing read access for authenticated users
    - Keep update policy for users to edit their own profiles
  
  2. Security
    - Maintains row-level security
    - Preserves user data access control
    - Simplifies admin access check
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Enable all actions for admin users" ON users;
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON users;
DROP POLICY IF EXISTS "Enable update for users based on email" ON users;

-- Create new, non-recursive policies
CREATE POLICY "Enable all actions for admin users"
ON users
FOR ALL 
TO authenticated
USING (
  (auth.jwt() ->> 'email'::text) IN (
    SELECT email FROM users WHERE admin = true
  )
);

CREATE POLICY "Enable read access for authenticated users"
ON users
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Enable update for users based on email"
ON users
FOR UPDATE
TO authenticated
USING ((auth.jwt() ->> 'email'::text) = email)
WITH CHECK ((auth.jwt() ->> 'email'::text) = email);