/*
  # Remove username column and implement programmatic username generation

  1. Changes
    - Remove username column from users table
    - Drop username unique constraint
    - Update RLS policies to use email instead of username
  
  2. Security
    - Maintain existing RLS policies but update them to use email
*/

-- Drop the username unique constraint
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_username_key;

-- Drop the username column
ALTER TABLE users DROP COLUMN IF EXISTS username;

-- Update RLS policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Allow users to read all profiles" ON public.users;
DROP POLICY IF EXISTS "Allow users to update own profile" ON public.users;
DROP POLICY IF EXISTS "Allow users to insert own profile" ON public.users;

-- Recreate policies using email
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