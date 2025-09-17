-- Drop existing policies
DROP POLICY IF EXISTS "Enable read for authenticated users" ON users;
DROP POLICY IF EXISTS "Enable insert for own profile" ON users;
DROP POLICY IF EXISTS "Enable update for own profile or admin" ON users;
DROP POLICY IF EXISTS "Enable delete for admins only" ON users;

-- Create new policies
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
  ((auth.uid() = id) AND (email IS NOT NULL) AND (email <> ''::text))
);

CREATE POLICY "Enable update for own profile or admin"
ON public.users
FOR UPDATE
TO authenticated
USING (
  ((auth.uid() = id) AND (email IS NOT NULL) AND (email <> ''::text)) OR
  (admin = true)
)
WITH CHECK (
  ((auth.uid() = id) AND (email IS NOT NULL) AND (email <> ''::text)) OR
  (admin = true)
);

-- Only admins can delete profiles
CREATE POLICY "Enable delete for admins only"
ON public.users
FOR DELETE
TO authenticated
USING (admin = true);

-- Add email constraint for non-admin users
CREATE OR REPLACE FUNCTION check_email_for_non_admin()
RETURNS TRIGGER AS $$
BEGIN
  IF NOT NEW.admin AND (NEW.email IS NULL OR NEW.email = '') THEN
    RAISE EXCEPTION 'Email is required for non-admin users';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS enforce_email_for_non_admin ON public.users;
CREATE TRIGGER enforce_email_for_non_admin
  BEFORE INSERT OR UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION check_email_for_non_admin();