-- First, make sure the app_settings table exists
CREATE TABLE IF NOT EXISTS app_settings (
  key text PRIMARY KEY,
  value text NOT NULL
);

-- Insert required settings
INSERT INTO app_settings (key, value)
VALUES 
  ('supabase_url', 'https://alumni.neeleyfellows.com'),
  ('service_role_key', 'your-service-role-key'),
  ('email_update_secret', 'your-email-update-secret')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- Create a function to check settings
CREATE OR REPLACE FUNCTION check_settings()
RETURNS TABLE (key text, value_preview text) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    a.key,
    CASE 
      WHEN a.key LIKE '%key' OR a.key LIKE '%secret' 
      THEN LEFT(a.value, 3) || '...' || RIGHT(a.value, 3)
      ELSE a.value
    END as value_preview
  FROM app_settings a;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION check_settings TO authenticated;