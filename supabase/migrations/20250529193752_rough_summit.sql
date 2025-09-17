-- Drop existing policies
DROP POLICY IF EXISTS "Allow users to read visible profiles" ON users;
DROP POLICY IF EXISTS "Allow users to update own profile or admin" ON users;
DROP POLICY IF EXISTS "Allow users to insert own profile or admin" ON users;
DROP POLICY IF EXISTS "Allow users to delete own profile or admin" ON users;
DROP POLICY IF EXISTS "Allow public username lookup" ON users;

-- Create policy to allow public username lookup (only username field)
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
USING ((visible = true) OR (email = auth.jwt() ->> 'email') OR admin = true);

CREATE POLICY "Allow users to update own profile or admin"
ON public.users
FOR UPDATE
TO authenticated
USING ((email = auth.jwt() ->> 'email') OR admin = true)
WITH CHECK ((email = auth.jwt() ->> 'email') OR admin = true);

CREATE POLICY "Allow users to insert own profile or admin"
ON public.users
FOR INSERT
TO authenticated
WITH CHECK ((email = auth.jwt() ->> 'email') OR admin = true);

CREATE POLICY "Allow users to delete own profile or admin"
ON public.users
FOR DELETE
TO authenticated
USING ((email = auth.jwt() ->> 'email') OR admin = true);

-- Ensure RLS is enabled
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users FORCE ROW LEVEL SECURITY;