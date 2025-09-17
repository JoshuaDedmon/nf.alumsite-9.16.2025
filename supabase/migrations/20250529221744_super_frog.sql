-- First, enable the pg_net extension
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;
GRANT USAGE ON SCHEMA extensions TO postgres, authenticated, service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA extensions TO postgres, authenticated, service_role;

-- Then recreate the trigger function
CREATE OR REPLACE FUNCTION public.trigger_update_auth_email()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only proceed if email has changed
  IF NEW.email IS DISTINCT FROM OLD.email THEN
    -- Make HTTP request to Edge Function
    PERFORM 
      extensions.http_post(
        url := current_setting('app.settings.supabase_url') || '/functions/v1/update-user-email',
        headers := jsonb_build_object(
          'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key'),
          'Content-Type', 'application/json',
          'x-secret-key', current_setting('app.settings.email_update_secret')
        ),
        body := jsonb_build_object(
          'user_id', NEW.id,
          'new_email', NEW.email
        )
      );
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