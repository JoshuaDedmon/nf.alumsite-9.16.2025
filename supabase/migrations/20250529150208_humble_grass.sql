-- Drop existing policies
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable update for users based on id" ON public.users;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable delete for own profile" ON public.users;

-- Create new simplified policies
CREATE POLICY "Enable read access for authenticated users"
ON public.users
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Enable update for users based on email"
ON public.users
FOR UPDATE
TO authenticated
USING (email = auth.jwt() ->> 'email')
WITH CHECK (email = auth.jwt() ->> 'email');

CREATE POLICY "Enable insert for authenticated users"
ON public.users
FOR INSERT
TO authenticated
WITH CHECK (email = auth.jwt() ->> 'email');

CREATE POLICY "Enable delete for own profile"
ON public.users
FOR DELETE
TO authenticated
USING (email = auth.jwt() ->> 'email');

-- Ensure username generation is working
CREATE OR REPLACE FUNCTION generate_clean_username(name text)
RETURNS text AS $$
BEGIN
  RETURN lower(regexp_replace(name, '[^a-zA-Z0-9]', '', 'g'));
END;
$$ LANGUAGE plpgsql;

-- Update existing usernames to ensure they're clean
UPDATE users
SET username = generate_clean_username(name)
WHERE username IS NULL OR username = '';