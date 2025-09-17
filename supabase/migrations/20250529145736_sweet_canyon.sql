-- Drop existing policies
DROP POLICY IF EXISTS "Enable all actions for admin users" ON public.users;
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable update for users based on email" ON public.users;

-- Create new policies with correct admin checks
CREATE POLICY "Enable all actions for admin users"
ON public.users
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid()
    AND admin = true
  )
);

CREATE POLICY "Enable read access for authenticated users"
ON public.users
FOR SELECT
TO authenticated
USING (
  (visible = true) OR 
  (id = auth.uid()) OR 
  EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid()
    AND admin = true
  )
);

CREATE POLICY "Enable update for users based on email"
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