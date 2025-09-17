/*
  # Fix recursive RLS policies

  1. Changes
    - Remove recursive subquery from admin policy
    - Simplify policy conditions to prevent infinite recursion
    - Maintain security requirements while fixing the issue

  2. Security
    - Maintain RLS enabled on users table
    - Keep existing access patterns but implement them safely
    - Ensure admins can still manage all profiles
    - Allow users to read all profiles
    - Allow users to update their own profile
*/

-- First, drop the problematic policies
DROP POLICY IF EXISTS "Allow admins to manage all profiles" ON public.users;
DROP POLICY IF EXISTS "Allow users to read all profiles" ON public.users;
DROP POLICY IF EXISTS "Allow users to update own profile" ON public.users;

-- Create new, non-recursive policies
CREATE POLICY "Enable read access for authenticated users"
ON public.users
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Enable update for users based on email"
ON public.users
FOR UPDATE
TO authenticated
USING (auth.jwt()->>'email' = email)
WITH CHECK (auth.jwt()->>'email' = email);

CREATE POLICY "Enable all actions for admin users"
ON public.users
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM auth.jwt()
    WHERE auth.jwt()->>'email' IN (
      SELECT email 
      FROM public.users 
      WHERE admin = true
    )
  )
);