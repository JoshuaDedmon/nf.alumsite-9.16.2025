/*
  # Fix RLS recursion in users table policies

  1. Changes
    - Remove recursive admin policy that was causing infinite recursion
    - Replace with simpler admin check using auth.jwt() -> is_admin
    - Maintain existing policies for non-admin users
  
  2. Security
    - Enable RLS on users table
    - Add policies for:
      - Admin users can perform all actions
      - Regular users can read all visible profiles
      - Users can update their own profile
*/

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Enable all actions for admin users" ON public.users;
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable update for users based on email" ON public.users;

-- Create new, non-recursive policies
CREATE POLICY "Enable all actions for admin users"
ON public.users
FOR ALL
TO authenticated
USING (
  (auth.jwt() ->> 'is_admin')::boolean = true
);

CREATE POLICY "Enable read access for authenticated users"
ON public.users
FOR SELECT
TO authenticated
USING (
  visible = true OR 
  auth.uid() = id OR 
  (auth.jwt() ->> 'is_admin')::boolean = true
);

CREATE POLICY "Enable update for users based on email"
ON public.users
FOR UPDATE
TO authenticated
USING (
  auth.uid() = id OR 
  (auth.jwt() ->> 'is_admin')::boolean = true
)
WITH CHECK (
  auth.uid() = id OR 
  (auth.jwt() ->> 'is_admin')::boolean = true
);