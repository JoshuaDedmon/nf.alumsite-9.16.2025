-- Drop existing policies
DROP POLICY IF EXISTS "Enable read for authenticated users" ON users;
DROP POLICY IF EXISTS "Enable insert for own profile" ON users;
DROP POLICY IF EXISTS "Enable update for own profile or admin" ON users;
DROP POLICY IF EXISTS "Enable delete for own profile or admin" ON users;

-- Create new policies with restrictions
CREATE POLICY "Enable read for authenticated users"
ON public.users
FOR SELECT
TO authenticated
USING (
  visible = true OR 
  auth.uid() = id OR
  admin = true
);

CREATE POLICY "Enable insert for own profile"
ON public.users
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = id AND
  email IS NOT NULL AND
  email != ''
);

CREATE POLICY "Enable update for own profile or admin"
ON public.users
FOR UPDATE
TO authenticated
USING (
  (auth.uid() = id AND email IS NOT NULL AND email != '') OR
  admin = true
)
WITH CHECK (
  (auth.uid() = id AND email IS NOT NULL AND email != '') OR
  admin = true
);

CREATE POLICY "Enable delete for admins only"
ON public.users
FOR DELETE
TO authenticated
USING (admin = true);

-- Add NOT NULL constraint for email
ALTER TABLE public.users
  ALTER COLUMN email SET NOT NULL;