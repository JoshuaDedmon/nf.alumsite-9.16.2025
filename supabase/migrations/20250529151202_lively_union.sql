-- Drop existing policies
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable update for users based on email" ON public.users;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable delete for own profile" ON public.users;

-- Create new policies with admin override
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
    SELECT 1 FROM public.users
    WHERE email = auth.jwt() ->> 'email'
    AND admin = true
  )
)
WITH CHECK (
  email = auth.jwt() ->> 'email' OR
  EXISTS (
    SELECT 1 FROM public.users
    WHERE email = auth.jwt() ->> 'email'
    AND admin = true
  )
);

CREATE POLICY "Enable insert for authenticated users"
ON public.users
FOR INSERT
TO authenticated
WITH CHECK (
  email = auth.jwt() ->> 'email' OR
  EXISTS (
    SELECT 1 FROM public.users
    WHERE email = auth.jwt() ->> 'email'
    AND admin = true
  )
);

CREATE POLICY "Enable delete for own profile or admin"
ON public.users
FOR DELETE
TO authenticated
USING (
  email = auth.jwt() ->> 'email' OR
  EXISTS (
    SELECT 1 FROM public.users
    WHERE email = auth.jwt() ->> 'email'
    AND admin = true
  )
);