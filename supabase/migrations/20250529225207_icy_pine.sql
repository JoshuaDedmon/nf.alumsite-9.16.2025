-- First, ensure app_settings has the correct values
INSERT INTO app_settings (key, value)
VALUES 
  ('supabase_url', 'https://alumni.neeleyfellows.com'),
  ('service_role_key', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV5amhiR2NpT2lKSVV6STFOaUlzSW5SNWNDSTZJa3BYVkNKOS5leUpwYzNNaU9pSnpkWEJoWW1GelpTSXNJblI1Y0NJNklrcFhWQ0o5IiwicmU'),
  ('email_update_secret', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9')
ON CONFLICT (key) DO UPDATE 
SET value = EXCLUDED.value;

-- Drop and recreate the trigger function with better logging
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
  -- Log the operation type
  RAISE NOTICE 'Email operation triggered: %', TG_OP;
  
  -- Always proceed for INSERT, and only for UPDATE if email changed
  IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND NEW.email IS DISTINCT FROM OLD.email) THEN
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

    -- Log request details
    RAISE NOTICE 'Making request to update auth email for user %', NEW.id;

    -- Make HTTP request to Edge Function
    BEGIN
      SELECT * FROM extensions.http(request) INTO result;
      
      -- Log the response
      IF result.status >= 200 AND result.status < 300 THEN
        RAISE NOTICE 'Successfully updated auth email for user %', NEW.id;
      ELSE
        RAISE WARNING 'Failed to update auth email. Status: %, Body: %', 
          result.status, result.content;
      END IF;
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'Error making HTTP request: %', SQLERRM;
    END;
  END IF;

  RETURN NEW;
END;
$$;

-- Drop and recreate the trigger to handle both INSERT and UPDATE
DROP TRIGGER IF EXISTS on_users_email_update ON public.users;
CREATE TRIGGER on_users_email_update
  AFTER INSERT OR UPDATE OF email ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION trigger_update_auth_email();