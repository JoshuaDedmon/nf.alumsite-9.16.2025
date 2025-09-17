-- First ensure username column exists and is properly configured
ALTER TABLE users ADD COLUMN IF NOT EXISTS username text;

-- Generate usernames for ALL users, including those without usernames
UPDATE users
SET username = generate_clean_username(name)
WHERE true;

-- Now make username required and unique
ALTER TABLE users 
  ALTER COLUMN username SET NOT NULL,
  ADD CONSTRAINT IF NOT EXISTS users_username_key UNIQUE (username);

-- Update the Edge Function's query to be more lenient
CREATE OR REPLACE FUNCTION get_user_by_username(search_username text)
RETURNS TABLE (email text) AS $$
BEGIN
  RETURN QUERY
  SELECT u.email 
  FROM users u 
  WHERE lower(u.username) = lower(trim(search_username));
END;
$$ LANGUAGE plpgsql;