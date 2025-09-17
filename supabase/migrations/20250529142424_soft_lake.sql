-- Create function to generate clean username
CREATE OR REPLACE FUNCTION generate_clean_username(name text)
RETURNS text AS $$
BEGIN
  -- Convert to lowercase and remove all non-alphanumeric characters
  RETURN lower(regexp_replace(name, '[^a-zA-Z0-9]', '', 'g'));
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update username when name changes
CREATE OR REPLACE FUNCTION update_username()
RETURNS TRIGGER AS $$
BEGIN
  -- Only update username if name has changed
  IF NEW.name IS DISTINCT FROM OLD.name THEN
    NEW.username := generate_clean_username(NEW.name);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add trigger to users table
DROP TRIGGER IF EXISTS update_username_trigger ON users;
CREATE TRIGGER update_username_trigger
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_username();