-- Enable the pg_net extension if not already enabled
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Create function to update auth email
CREATE OR REPLACE FUNCTION public.trigger_update_auth_email()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  edge_function_url text;
  edge_function_key text;
  email_update_secret text;
BEGIN
  -- Get environment variables
  edge_function_url := current_setting('app.settings.edge_function_url', true);
  edge_function_key := current_setting('app.settings.edge_function_key', true);
  email_update_secret := current_setting('app.settings.email_update_secret', true);

  -- Only proceed if email has changed
  IF NEW.email IS DISTINCT FROM OLD.email THEN
    -- Make HTTP request to Edge Function
    PERFORM 
      pg_net.http_post(
        url := edge_function_url || '/functions/v1/update-user-email',
        headers := jsonb_build_object(
          'Authorization', 'Bearer ' || edge_function_key,
          'Content-Type', 'application/json',
          'x-secret-key', email_update_secret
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

-- Create trigger on users table
DROP TRIGGER IF EXISTS on_users_email_update ON public.users;
CREATE TRIGGER on_users_email_update
  AFTER UPDATE OF email ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION trigger_update_auth_email();