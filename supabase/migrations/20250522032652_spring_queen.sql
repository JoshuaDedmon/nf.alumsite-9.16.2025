/*
  # Create users table with admin fields

  1. New Tables
    - `users` table with the following columns:
      - `admin` (boolean) - Indicates if user has admin privileges
      - `visible` (boolean) - Controls user visibility in the portal
      - `name` (text) - User's full name
      - `cohort` (text) - User's cohort/class year
      - `email` (text) - User's email address
      - `city` (text) - User's current city
      - `state` (text) - User's current state
      - `role` (text) - User's professional role
      - `company` (text) - User's company
      - `linkedin` (text) - User's LinkedIn profile URL

  2. Security
    - Enable Row Level Security
    - Add policies for authenticated users
*/

-- Create users table
CREATE TABLE public.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  admin boolean DEFAULT false,
  visible boolean DEFAULT true,
  name text NOT NULL,
  cohort text,
  email text NOT NULL UNIQUE,
  city text,
  state text,
  role text,
  company text,
  linkedin text
);

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Allow users to read visible profiles"
  ON public.users
  FOR SELECT
  TO authenticated
  USING (visible = true OR email = auth.jwt() ->> 'email');

CREATE POLICY "Allow users to update own profile"
  ON public.users
  FOR UPDATE
  TO authenticated
  USING (email = auth.jwt() ->> 'email');

CREATE POLICY "Allow users to insert own profile"
  ON public.users
  FOR INSERT
  TO authenticated
  WITH CHECK (email = auth.jwt() ->> 'email');

-- Add sample data
INSERT INTO public.users (name, cohort, email, city, state, role, company, linkedin, admin, visible)
VALUES
  ('John Doe', '2020', 'john@example.com', 'Fort Worth', 'TX', 'Software Engineer', 'Tech Corp', 'https://linkedin.com/in/johndoe', false, true),
  ('Jane Smith', '2021', 'jane@example.com', 'Dallas', 'TX', 'Product Manager', 'Innovation Inc', 'https://linkedin.com/in/janesmith', false, true),
  ('Admin User', '2019', 'admin@neeleyfellows.com', 'Fort Worth', 'TX', 'Administrator', 'Neeley School of Business', null, true, true);