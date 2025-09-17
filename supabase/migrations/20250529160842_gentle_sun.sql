-- Drop existing policies
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable update for users based on email" ON public.users;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable delete for own profile" ON public.users;

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Policy 1: Allow non-authenticated users to read usernames for login
CREATE POLICY "Allow anon to read usernames"
ON public.users
FOR SELECT 
TO anon
USING (true);

-- Policy 2: Allow authenticated users to read all profiles
CREATE POLICY "Enable read access for authenticated users"
ON public.users
FOR SELECT
TO authenticated
USING (true);

-- Policy 3: Allow users to update their own profile or admin to update any profile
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

-- Policy 4: Allow users to insert their own profile or admin to insert any profile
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

-- Policy 5: Allow users to delete their own profile or admin to delete any profile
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