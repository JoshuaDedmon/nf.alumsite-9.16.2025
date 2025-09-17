-- First, make sure the app_settings table exists
CREATE TABLE IF NOT EXISTS app_settings (
  key text PRIMARY KEY,
  value text NOT NULL DEFAULT ''
);

-- Create function to safely get environment variables
CREATE OR REPLACE FUNCTION get_env_var(var_name text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN COALESCE(current_setting('app.settings.' || var_name, true), '');
END;
$$;

-- Create function to verify settings
CREATE OR REPLACE FUNCTION verify_settings()
RETURNS TABLE (setting_name text, status text, message text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    s.key,
    CASE WHEN s.value != '' THEN 'OK' ELSE 'MISSING' END,
    CASE WHEN s.value != '' THEN 'Configuration looks valid' ELSE 'Configuration value is missing' END
  FROM app_settings s;
END;
$$;

-- Update settings with actual environment variables
INSERT INTO app_settings (key, value)
VALUES 
  ('supabase_url', get_env_var('supabase_url')),
  ('service_role_key', get_env_var('service_role_key')),
  ('email_update_secret', get_env_var('email_update_secret'))
ON CONFLICT (key) DO UPDATE 
SET value = EXCLUDED.value;