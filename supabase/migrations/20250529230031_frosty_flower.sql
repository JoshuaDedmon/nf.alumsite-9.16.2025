-- Drop the email update trigger and function since we're handling email sync in the Edge Function
DROP TRIGGER IF EXISTS on_users_email_update ON public.users;
DROP FUNCTION IF EXISTS trigger_update_auth_email();

-- Keep app_settings table for other configuration needs
CREATE TABLE IF NOT EXISTS app_settings (
  key text PRIMARY KEY,
  value text NOT NULL
);

-- Insert required settings
INSERT INTO app_settings (key, value)
VALUES 
  ('supabase_url', 'https://alumni.neeleyfellows.com')
ON CONFLICT (key) DO UPDATE 
SET value = EXCLUDED.value;

-- Ensure username is always lowercase
CREATE OR REPLACE FUNCTION clean_username()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.username := lower(NEW.username);
  RETURN NEW;
END;
$$;

-- Create trigger for username cleaning
DROP TRIGGER IF EXISTS clean_username_trigger ON users;
CREATE TRIGGER clean_username_trigger
  BEFORE INSERT OR UPDATE OF username ON users
  FOR EACH ROW
  EXECUTE FUNCTION clean_username();