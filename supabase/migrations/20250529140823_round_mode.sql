-- Clean existing usernames
UPDATE users
SET username = generate_clean_username(name)
WHERE username IS NOT NULL;