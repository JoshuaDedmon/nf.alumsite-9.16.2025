-- Drop existing policies
DROP POLICY IF EXISTS "Allow users to read visible profiles" ON users CASCADE;
DROP POLICY IF EXISTS "Allow users to update own profile or admin" ON users CASCADE;
DROP POLICY IF EXISTS "Allow users to insert own profile or admin" ON users CASCADE;
DROP POLICY IF EXISTS "Allow users to delete own profile or admin" ON users CASCADE;

-- Drop and recreate the admin check function
DROP FUNCTION IF EXISTS public.is_admin_user() CASCADE;

-- Create SECURITY DEFINER function for admin check
CREATE OR REPLACE FUNCTION public.is_admin_user()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM users
    WHERE email = auth.jwt() ->> 'email'
    AND admin = true
  );
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.is_admin_user() TO authenticated;

-- Allow public access to usernames for login
CREATE POLICY "Allow public username lookup"
ON public.users
FOR SELECT
TO anon
USING (true);

-- Create policies for authenticated users
CREATE POLICY "Allow users to read visible profiles"
ON public.users
FOR SELECT
TO authenticated
USING ((visible = true) OR (email = auth.jwt() ->> 'email') OR is_admin_user());

CREATE POLICY "Allow users to update own profile or admin"
ON public.users
FOR UPDATE
TO authenticated
USING ((email = auth.jwt() ->> 'email') OR is_admin_user())
WITH CHECK ((email = auth.jwt() ->> 'email') OR is_admin_user());

CREATE POLICY "Allow users to insert own profile or admin"
ON public.users
FOR INSERT
TO authenticated
WITH CHECK ((email = auth.jwt() ->> 'email') OR is_admin_user());

CREATE POLICY "Allow users to delete own profile or admin"
ON public.users
FOR DELETE
TO authenticated
USING ((email = auth.jwt() ->> 'email') OR is_admin_user());

-- Ensure RLS is enabled
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;