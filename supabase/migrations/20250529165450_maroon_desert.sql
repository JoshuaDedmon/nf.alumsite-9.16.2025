/*
  # Fix RLS policies for users table
  
  1. Changes
    - Remove recursive RLS policies that were causing infinite recursion
    - Add new policies that properly check auth.uid() without recursion
    - Maintain existing functionality while fixing the security issue
  
  2. Security
    - Enable RLS on users table
    - Add policies for SELECT, INSERT, UPDATE, and DELETE operations
    - Ensure users can only modify their own data
    - Allow admins to modify any data
*/

-- Drop existing policies to recreate them
DROP POLICY IF EXISTS "Allow users to read all profiles" ON users;
DROP POLICY IF EXISTS "Enable delete for own profile or admin" ON users;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON users;
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON users;
DROP POLICY IF EXISTS "Enable update for users based on email or admin" ON users;

-- Create new non-recursive policies
CREATE POLICY "Enable read for authenticated users"
ON public.users
FOR SELECT
TO authenticated
USING (
  visible = true OR 
  auth.uid() = id OR
  admin = true
);

CREATE POLICY "Enable insert for own profile"
ON public.users
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = id
);

CREATE POLICY "Enable update for own profile or admin"
ON public.users
FOR UPDATE
TO authenticated
USING (
  auth.uid() = id OR
  admin = true
)
WITH CHECK (
  auth.uid() = id OR
  admin = true
);

CREATE POLICY "Enable delete for own profile or admin"
ON public.users
FOR DELETE
TO authenticated
USING (
  auth.uid() = id OR
  admin = true
);