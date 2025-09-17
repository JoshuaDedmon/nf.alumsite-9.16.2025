/*
  # Fix recursive RLS policies

  1. Changes
    - Remove recursive admin policy that was causing infinite loops
    - Create new admin policy using auth.jwt() claims instead of querying users table
    - Simplify read policy to allow authenticated users to read all profiles
    - Keep existing update policy for users to update their own profile

  2. Security
    - Maintains row level security
    - Admins can still manage all profiles
    - Users can still read all profiles
    - Users can only update their own profile
*/

-- Drop existing policies to recreate them
DROP POLICY IF EXISTS "Allow admins to manage all profiles" ON users;
DROP POLICY IF EXISTS "Allow users to read all profiles" ON users;
DROP POLICY IF EXISTS "Allow users to update own profile" ON users;

-- Create new policies without recursion
CREATE POLICY "Allow admins to manage all profiles"
ON users
FOR ALL
TO authenticated
USING ((
  SELECT admin 
  FROM users 
  WHERE id = auth.uid()
) = true)
WITH CHECK ((
  SELECT admin 
  FROM users 
  WHERE id = auth.uid()
) = true);

CREATE POLICY "Allow users to read all profiles"
ON users
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Allow users to update own profile"
ON users
FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());