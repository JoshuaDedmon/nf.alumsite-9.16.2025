-- Drop existing policies with CASCADE to handle dependencies
DROP POLICY IF EXISTS "Allow users to read visible profiles" ON users CASCADE;
DROP POLICY IF EXISTS "Allow users to update own profile or admin" ON users CASCADE;
DROP POLICY IF EXISTS "Allow users to insert own profile or admin" ON users CASCADE;
DROP POLICY IF EXISTS "Allow users to delete own profile or admin" ON users CASCADE;

-- Drop and recreate the admin check function
DROP FUNCTION IF EXISTS public.is_admin_user() CASCADE;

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
    WHERE email = auth.jwt() ->> 'email'
    AND admin = true
  );
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.is_admin_user() TO authenticated;

-- Create new policies that match the requirements exactly

-- Policy 1: Read Access
-- "Authenticated users can read profiles that are marked as visible, 
-- their own profile, and any profile if they have administrator privileges"
CREATE POLICY "Allow users to read visible profiles"
ON public.users
FOR SELECT
TO authenticated
USING (
  visible = true OR                           -- Can see visible profiles
  email = auth.jwt() ->> 'email' OR          -- Can see own profile
  is_admin_user()                            -- Admins can see all profiles
);

-- Policy 2: Profile Management
-- "Users can update their own profiles, and administrators can manage any profile"
CREATE POLICY "Allow users to update own profile or admin"
ON public.users
FOR UPDATE
TO authenticated
USING (
  email = auth.jwt() ->> 'email' OR          -- Can update own profile
  is_admin_user()                            -- Admins can update any profile
)
WITH CHECK (
  email = auth.jwt() ->> 'email' OR          -- Can update own profile
  is_admin_user()                            -- Admins can update any profile
);

-- Policy 3: Insert Policy (follows same pattern as update)
CREATE POLICY "Allow users to insert own profile or admin"
ON public.users
FOR INSERT
TO authenticated
WITH CHECK (
  email = auth.jwt() ->> 'email' OR          -- Can insert own profile
  is_admin_user()                            -- Admins can insert any profile
);

-- Policy 4: Delete Policy (follows same pattern as update)
CREATE POLICY "Allow users to delete own profile or admin"
ON public.users
FOR DELETE
TO authenticated
USING (
  email = auth.jwt() ->> 'email' OR          -- Can delete own profile
  is_admin_user()                            -- Admins can delete any profile
);

-- Ensure RLS is enabled
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;