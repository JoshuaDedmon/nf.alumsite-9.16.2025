-- First, enable the http extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "http" WITH SCHEMA extensions;
GRANT USAGE ON SCHEMA extensions TO postgres, authenticated, service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA extensions TO postgres, authenticated, service_role;

-- Create custom settings table for application configuration if it doesn't exist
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

-- Recreate the trigger function with detailed logging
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
  -- Log the email operation
  RAISE NOTICE 'Email operation: %', TG_OP;
  IF TG_OP = 'UPDATE' THEN
    RAISE NOTICE 'Email update: % -> %', OLD.email, NEW.email;
  ELSE
    RAISE NOTICE 'New email: %', NEW.email;
  END IF;
  
  -- Proceed for both INSERT and UPDATE operations
  IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND NEW.email IS DISTINCT FROM OLD.email) THEN
    -- Log the settings being used
    RAISE NOTICE 'Using Supabase URL: %', get_setting('supabase_url');
    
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

    -- Log the request details
    RAISE NOTICE 'Making request to: %', request.uri;
    RAISE NOTICE 'Request body: %', request.content;

    -- Make HTTP request to Edge Function
    BEGIN
      SELECT * FROM extensions.http(request) INTO result;
      
      -- Log the response
      RAISE NOTICE 'Response status: %', result.status;
      RAISE NOTICE 'Response body: %', result.content;
      
      -- Check for errors
      IF result.status >= 400 THEN
        RAISE WARNING 'Edge Function returned error status % with body: %', 
          result.status, result.content;
      END IF;
    EXCEPTION WHEN OTHERS THEN
      -- Log any errors that occur during the request
      RAISE WARNING 'Error making HTTP request: %', SQLERRM;
    END;
  END IF;

  RETURN NEW;
END;
$$;

-- Recreate the trigger to handle both INSERT and UPDATE
DROP TRIGGER IF EXISTS on_users_email_update ON public.users;
CREATE TRIGGER on_users_email_update
  AFTER INSERT OR UPDATE OF email ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION trigger_update_auth_email();

-- Function to verify settings
CREATE OR REPLACE FUNCTION verify_settings()
RETURNS TABLE (
  setting_name text,
  status text,
  message text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    key,
    CASE 
      WHEN value IS NULL OR value = '' THEN 'Missing'
      WHEN key LIKE '%url' AND value NOT LIKE 'http%://%' THEN 'Invalid'
      WHEN key LIKE '%key' AND length(value) < 20 THEN 'Invalid'
      ELSE 'OK'
    END,
    CASE 
      WHEN value IS NULL OR value = '' THEN 'Value is missing'
      WHEN key LIKE '%url' AND value NOT LIKE 'http%://%' THEN 'URL must start with http:// or https://'
      WHEN key LIKE '%key' AND length(value) < 20 THEN 'Key seems too short'
      ELSE 'Configuration looks valid'
    END
  FROM app_settings
  WHERE key IN ('supabase_url', 'service_role_key', 'email_update_secret');
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION verify_settings TO authenticated;