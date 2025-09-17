-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Allow users to read visible profiles" ON public.users;
DROP POLICY IF EXISTS "Allow users to update own profile" ON public.users;
DROP POLICY IF EXISTS "Allow users to insert own profile" ON public.users;

-- Create new policies
CREATE POLICY "Allow users to read visible profiles"
  ON public.users
  FOR SELECT
  TO authenticated
  USING ((visible = true) OR (email = auth.jwt() ->> 'email'));

CREATE POLICY "Allow users to update own profile"
  ON public.users
  FOR UPDATE
  TO authenticated
  USING (email = auth.jwt() ->> 'email');

CREATE POLICY "Allow users to insert own profile"
  ON public.users
  FOR INSERT
  TO authenticated
  WITH CHECK (email = auth.jwt() ->> 'email');

-- Add policy for admins to manage all profiles
CREATE POLICY "Allow admins to manage all profiles"
  ON public.users
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE email = auth.jwt() ->> 'email'
      AND admin = true
    )
  );