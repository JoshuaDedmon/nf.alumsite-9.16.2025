/*
  # Clean up users table schema and policies

  1. Security
    - Enable Row Level Security
    - Update policies for authenticated users
    - Ensure proper constraints and data integrity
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

-- Ensure proper constraints
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.table_constraints 
        WHERE constraint_name = 'birthday_valid_date_check'
    ) THEN
        ALTER TABLE users 
        ADD CONSTRAINT birthday_valid_date_check 
        CHECK (birthday IS NULL OR 
               birthday >= '1900-01-01' AND 
               birthday <= '2100-12-31');
    END IF;
END $$;

-- Ensure username is unique and required
ALTER TABLE users ALTER COLUMN username SET NOT NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.table_constraints 
        WHERE constraint_name = 'users_username_key'
    ) THEN
        ALTER TABLE users 
        ADD CONSTRAINT users_username_key UNIQUE (username);
    END IF;
END $$;