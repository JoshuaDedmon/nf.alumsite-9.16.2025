-- First drop all existing policies to avoid conflicts
DROP POLICY IF EXISTS "Allow anon to read usernames" ON public.users;
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable update for users based on email or admin" ON public.users;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable delete for own profile or admin" ON public.users;
DROP POLICY IF EXISTS "Allow users to read all profiles" ON public.users;
DROP POLICY IF EXISTS "Allow users to update own profile" ON public.users;
DROP POLICY IF EXISTS "Allow admins to manage all profiles" ON public.users;

-- Create new policies
CREATE POLICY "Enable read access for authenticated users"
ON public.users
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Enable update for users based on email or admin"
ON public.users
FOR UPDATE
TO authenticated
USING (
  email = auth.jwt() ->> 'email' OR
  EXISTS (
    SELECT 1 FROM users users_1
    WHERE users_1.email = auth.jwt() ->> 'email'
    AND users_1.admin = true
  )
)
WITH CHECK (
  email = auth.jwt() ->> 'email' OR
  EXISTS (
    SELECT 1 FROM users users_1
    WHERE users_1.email = auth.jwt() ->> 'email'
    AND users_1.admin = true
  )
);

CREATE POLICY "Enable insert for authenticated users"
ON public.users
FOR INSERT
TO authenticated
WITH CHECK (
  email = auth.jwt() ->> 'email' OR
  EXISTS (
    SELECT 1 FROM users users_1
    WHERE users_1.email = auth.jwt() ->> 'email'
    AND users_1.admin = true
  )
);

CREATE POLICY "Enable delete for own profile or admin"
ON public.users
FOR DELETE
TO authenticated
USING (
  email = auth.jwt() ->> 'email' OR
  EXISTS (
    SELECT 1 FROM users users_1
    WHERE users_1.email = auth.jwt() ->> 'email'
    AND users_1.admin = true
  )
);