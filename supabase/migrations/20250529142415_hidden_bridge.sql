-- Drop existing policies
DROP POLICY IF EXISTS "Allow admins to manage all profiles" ON users;
DROP POLICY IF EXISTS "Allow users to read all profiles" ON users;
DROP POLICY IF EXISTS "Allow users to update own profile" ON users;

-- Create new policies with proper authentication checks
CREATE POLICY "Allow users to read all profiles"
ON users
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Allow users to update own profile"
ON users
FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

CREATE POLICY "Allow admins to manage all profiles"
ON users
FOR ALL
TO authenticated
USING (admin = true)
WITH CHECK (admin = true);