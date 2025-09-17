-- First, enable the http extension
CREATE EXTENSION IF NOT EXISTS "http" WITH SCHEMA extensions;
GRANT USAGE ON SCHEMA extensions TO postgres, authenticated, service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA extensions TO postgres, authenticated, service_role;

-- Create custom settings table for application configuration
CREATE TABLE IF NOT EXISTS app_settings (
  key text PRIMARY KEY,
  value text NOT NULL
);

-- Create function to get setting value
CREATE OR REPLACE FUNCTION get_setting(setting_name text)
RETURNS text
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT value FROM app_settings WHERE key = setting_name;
$$;

-- Recreate the trigger function using the new settings function
CREATE OR REPLACE FUNCTION public.trigger_update_auth_email()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  request extensions.http_request;
  result extensions.http_response;
BEGIN
  -- Only proceed if email has changed
  IF NEW.email IS DISTINCT FROM OLD.email THEN
    -- Build the request
    SELECT
      'POST',
      get_setting('supabase_url') || '/functions/v1/update-user-email',
      ARRAY[
        ('Authorization', 'Bearer ' || get_setting('service_role_key')),
        ('Content-Type', 'application/json'),
        ('x-secret-key', get_setting('email_update_secret'))
      ],
      'application/json',
      json_build_object(
        'user_id', NEW.id,
        'new_email', NEW.email
      )::text
    INTO request;

    -- Make HTTP request to Edge Function
    SELECT * FROM extensions.http(request) INTO result;
  END IF;

  RETURN NEW;
END;
$$;

-- Recreate the trigger
DROP TRIGGER IF EXISTS on_users_email_update ON public.users;
CREATE TRIGGER on_users_email_update
  AFTER UPDATE OF email ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION trigger_update_auth_email();