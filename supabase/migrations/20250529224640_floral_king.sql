-- First, make sure the app_settings table exists
CREATE TABLE IF NOT EXISTS app_settings (
  key text PRIMARY KEY,
  value text NOT NULL
);

-- Insert or update settings
INSERT INTO app_settings (key, value)
VALUES 
  ('supabase_url', 'https://alumni.neeleyfellows.com')
ON CONFLICT (key) DO UPDATE 
SET value = EXCLUDED.value;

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
    CASE 
      WHEN s.value IS NULL OR s.value = '' THEN 'MISSING'
      WHEN s.key LIKE '%url' AND s.value NOT LIKE 'http%://%' THEN 'INVALID'
      ELSE 'OK'
    END,
    CASE 
      WHEN s.value IS NULL OR s.value = '' THEN 'Configuration value is missing'
      WHEN s.key LIKE '%url' AND s.value NOT LIKE 'http%://%' THEN 'Invalid URL format'
      ELSE 'Configuration looks valid'
    END
  FROM app_settings s;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION verify_settings TO authenticated;