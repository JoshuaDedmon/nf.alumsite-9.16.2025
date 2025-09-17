-- Drop existing policies
DROP POLICY IF EXISTS "Enable read for authenticated users" ON users;
DROP POLICY IF EXISTS "Enable update for own profile or admin" ON users;
DROP POLICY IF EXISTS "Enable insert for own profile" ON users;
DROP POLICY IF EXISTS "Enable delete for admins only" ON users;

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
    WHERE id = auth.uid()
    AND admin = true
  );
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.is_admin_user() TO authenticated;

-- Create new policies using the SECURITY DEFINER function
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
  id = auth.uid() OR
  public.is_admin_user()
)
WITH CHECK (
  id = auth.uid() OR
  public.is_admin_user()
);

CREATE POLICY "Enable insert for own profile or admin"
ON public.users
FOR INSERT
TO authenticated
WITH CHECK (
  id = auth.uid() OR
  public.is_admin_user()
);

CREATE POLICY "Enable delete for admins only"
ON public.users
FOR DELETE
TO authenticated
USING (public.is_admin_user());