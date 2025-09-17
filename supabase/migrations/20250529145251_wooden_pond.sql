-- Drop existing policies to start fresh
DROP POLICY IF EXISTS "Allow admins to manage all profiles" ON users;
DROP POLICY IF EXISTS "Allow users to read all profiles" ON users;
DROP POLICY IF EXISTS "Allow users to update own profile" ON users;

-- Policy 1: Allow all authenticated users to read profiles
-- This is the most permissive read policy to ensure search and display always work
CREATE POLICY "Allow users to read all profiles"
ON users
FOR SELECT
TO authenticated
USING (true);

-- Policy 2: Allow users to update their own profile
-- Simple policy using email match for reliability
CREATE POLICY "Allow users to update own profile"
ON users
FOR UPDATE
TO authenticated
USING (email = auth.jwt() ->> 'email')
WITH CHECK (email = auth.jwt() ->> 'email');

-- Policy 3: Allow admins full access
-- Simplified admin check that's more reliable
CREATE POLICY "Allow admins to manage all profiles"
ON users
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 
    FROM users 
    WHERE email = auth.jwt() ->> 'email' 
    AND admin = true
  )
);

-- Enable RLS on the users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;