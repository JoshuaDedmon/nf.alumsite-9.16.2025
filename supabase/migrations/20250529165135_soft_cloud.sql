-- First drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable update for users based on email or admin" ON public.users;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable delete for own profile or admin" ON public.users;

-- Create new policies with visibility checks
CREATE POLICY "Enable read access for authenticated users"
ON public.users
FOR SELECT
TO authenticated
USING (
  visible = true OR                                    -- Can see visible profiles
  email = auth.jwt() ->> 'email' OR                   -- Can always see own profile
  EXISTS (                                            -- Admins can see all profiles
    SELECT 1 FROM users users_1
    WHERE users_1.email = auth.jwt() ->> 'email'
    AND users_1.admin = true
  )
);

-- Keep existing update policy unchanged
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

-- Keep existing insert policy unchanged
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

-- Keep existing delete policy unchanged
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