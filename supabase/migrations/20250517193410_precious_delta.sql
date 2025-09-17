/*
  # Fix security issues

  1. Security Changes
    - Enable Row Level Security on users table
    - Add proper RLS policies for authenticated users
    - Ensure all security policies are properly configured
*/

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Allow users to read all profiles" ON public.users;
DROP POLICY IF EXISTS "Allow users to update own profile" ON public.users;
DROP POLICY IF EXISTS "Allow users to insert own profile" ON public.users;

-- Create clean policies
CREATE POLICY "Allow users to read all profiles"
    ON public.users FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Allow users to update own profile"
    ON public.users FOR UPDATE
    TO authenticated
    USING (email = auth.jwt() ->> 'email');

CREATE POLICY "Allow users to insert own profile"
    ON public.users FOR INSERT
    TO authenticated
    WITH CHECK (email = auth.jwt() ->> 'email');