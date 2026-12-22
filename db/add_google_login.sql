-- use ALTER TABLE to add columns for google user login

-- IF NOT EXISTS makes the script safe to re-run
-- UNIQUE means one Google account can't be linked to two customers
-- and it makes looking up google_id fast
-- It allows NULL, so all the exisiting password users are fine
-- UNIQUE allows many NULLs.

ALTER TABLE customers
    ALTER COLUMN password_hash DROP NOT NULL,
    ADD COLUMN IF NOT EXISTS google_id varchar(255) UNIQUE;