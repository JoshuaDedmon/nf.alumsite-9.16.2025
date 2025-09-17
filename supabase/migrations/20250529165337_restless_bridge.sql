/*
  # Fix RLS policy recursion

  1. Changes
    - Drop existing problematic policy that was causing infinite recursion
    - Create new simplified policy for reading user profiles
    - Policy allows all authenticated users to read profiles without recursive checks
  
  2. Security
    - Maintains RLS protection by still requiring authentication
    - Simplifies access control while preserving security boundaries
*/

-- Drop the problematic policy that's causing recursion
DROP POLICY IF EXISTS "Allow users to read all profiles" ON public.users;

-- Create new simplified policy that avoids recursion
CREATE POLICY "Allow users to read all profiles" 
ON public.users 
FOR SELECT 
TO authenticated 
USING (true);