/*
  # Update RLS policies and sample data

  1. Security
    - Enable Row Level Security on users table
    - Drop existing policies to avoid conflicts
    - Create new policies for:
      - Reading all profiles (authenticated users)
      - Updating own profile (authenticated users)
      - Inserting own profile (authenticated users)
  
  2. Data
    - Add sample data if table is empty
    - Include 5 example users with varied roles and locations
*/

-- Enable Row Level Security if not already enabled
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_tables
        WHERE schemaname = 'public'
          AND tablename = 'users'
          AND rowsecurity = true
    ) THEN
        ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
    END IF;
END $$;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow users to read all profiles" ON public.users;
DROP POLICY IF EXISTS "Allow users to update own profile" ON public.users;
DROP POLICY IF EXISTS "Allow users to insert own profile" ON public.users;

-- Create policies with proper type handling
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

-- Add sample data if table is empty
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.users LIMIT 1) THEN
        INSERT INTO public.users (name, email, city, state, birthday, role)
        VALUES
            ('John Doe', 'john@example.com', 'Austin', 'TX', '1990-01-15', 'Member'),
            ('Jane Smith', 'jane@example.com', 'Dallas', 'TX', '1992-05-20', 'Mentor'),
            ('Mike Johnson', 'mike@example.com', 'Chicago', 'IL', '1988-11-05', 'Alumni'),
            ('Sarah Williams', 'sarah@example.com', 'New York', 'NY', '1995-07-30', 'Member'),
            ('Robert Davis', 'robert@example.com', 'San Francisco', 'CA', '1991-03-10', 'Board Member');
    END IF;
END $$;