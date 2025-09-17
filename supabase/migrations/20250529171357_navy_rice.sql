-- Drop existing policies
DROP POLICY IF EXISTS "Enable read for authenticated users" ON users;
DROP POLICY IF EXISTS "Enable insert for own profile" ON users;
DROP POLICY IF EXISTS "Enable update for own profile or admin" ON users;
DROP POLICY IF EXISTS "Enable delete for admins only" ON users;

-- Create simplified policies
CREATE POLICY "Enable read for authenticated users"
ON public.users
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Enable update for own profile or admin"
ON public.users
FOR UPDATE
TO authenticated
USING (
  (id = auth.uid()) OR
  EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid()
    AND admin = true
  )
)
WITH CHECK (
  (id = auth.uid()) OR
  EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid()
    AND admin = true
  )
);

CREATE POLICY "Enable insert for own profile"
ON public.users
FOR INSERT
TO authenticated
WITH CHECK (id = auth.uid());

CREATE POLICY "Enable delete for admins only"
ON public.users
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid()
    AND admin = true
  )
);

-- Drop the trigger that might be causing issues
DROP TRIGGER IF EXISTS enforce_email_for_non_admin ON public.users;
DROP FUNCTION IF EXISTS check_email_for_non_admin;