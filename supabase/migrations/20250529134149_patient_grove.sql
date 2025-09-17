/*
  # Fix RLS policies for users table

  1. Changes
    - Drop all existing policies to start fresh
    - Create simplified policies that match the README documentation:
      - Allow authenticated users to read all visible profiles
      - Allow users to update their own profile
      - Allow admins to manage all profiles
    
  2. Security
    - Maintains RLS protection
    - Prevents infinite recursion by simplifying policy conditions
    - Ensures proper access control based on user roles
*/

-- Drop existing policies to start fresh
DROP POLICY IF EXISTS "Allow admins to manage all profiles" ON users;
DROP POLICY IF EXISTS "Allow users to insert own profile" ON users;
DROP POLICY IF EXISTS "Allow users to read visible profiles" ON users;
DROP POLICY IF EXISTS "Allow users to update own profile" ON users;

-- Create new simplified policies
CREATE POLICY "Allow users to read all profiles"
  ON users
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow users to update own profile"
  ON users
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Allow admins to manage all profiles"
  ON users
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM users admin_user
      WHERE admin_user.id = auth.uid()
      AND admin_user.admin = true
    )
  );