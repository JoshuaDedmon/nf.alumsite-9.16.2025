/*
  # Fix LinkedIn URL formatting

  1. Changes
    - Update LinkedIn URLs to ensure they start with "https://www."
    - Only modify URLs that don't already have the correct prefix
    - Preserve NULL values
  
  2. Security
    - No changes to RLS policies
    - No data loss - only URL standardization
*/

-- Update LinkedIn URLs to ensure proper format
UPDATE users
SET linkedin = 
  CASE 
    WHEN linkedin IS NULL THEN NULL
    WHEN linkedin LIKE 'https://www.linkedin.com/%' THEN linkedin
    WHEN linkedin LIKE 'https://linkedin.com/%' THEN REPLACE(linkedin, 'https://linkedin.com/', 'https://www.linkedin.com/')
    WHEN linkedin LIKE 'http://www.linkedin.com/%' THEN REPLACE(linkedin, 'http://', 'https://')
    WHEN linkedin LIKE 'http://linkedin.com/%' THEN REPLACE(linkedin, 'http://linkedin.com/', 'https://www.linkedin.com/')
    WHEN linkedin LIKE 'www.linkedin.com/%' THEN CONCAT('https://', linkedin)
    WHEN linkedin LIKE 'linkedin.com/%' THEN CONCAT('https://www.', linkedin)
    ELSE CASE 
      WHEN linkedin ~ '^[a-zA-Z0-9-]+$' THEN CONCAT('https://www.linkedin.com/in/', linkedin)
      ELSE CONCAT('https://www.linkedin.com/in/', REGEXP_REPLACE(linkedin, '^/in/|^in/|^/|/', ''))
    END
  END
WHERE linkedin IS NOT NULL;