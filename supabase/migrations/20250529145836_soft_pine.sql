-- Drop existing policies
DROP POLICY IF EXISTS "Enable all actions for admin users" ON public.users;
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable update for users based on email" ON public.users;

-- Simple, non-recursive policies
CREATE POLICY "Enable read access for authenticated users"
ON public.users
FOR SELECT
TO authenticated
USING (
  visible = true OR 
  id = auth.uid()
);

CREATE POLICY "Enable update for users based on id"
ON public.users
FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

CREATE POLICY "Enable insert for authenticated users"
ON public.users
FOR INSERT
TO authenticated
WITH CHECK (id = auth.uid());

CREATE POLICY "Enable delete for own profile"
ON public.users
FOR DELETE
TO authenticated
USING (id = auth.uid());