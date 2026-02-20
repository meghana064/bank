-- Migration: Add transfer feature
-- Run this in Supabase SQL Editor after schema.sql

-- Add account_number to users (10-digit unique)
ALTER TABLE users ADD COLUMN IF NOT EXISTS account_number VARCHAR(10) UNIQUE;

-- Generate account numbers for existing users
DO $$
DECLARE
  r RECORD;
  acc_num TEXT;
  exists_check INT;
BEGIN
  FOR r IN SELECT id FROM users WHERE account_number IS NULL
  LOOP
    LOOP
      acc_num := LPAD(FLOOR(RANDOM() * 10000000000)::TEXT, 10, '0');
      SELECT 1 INTO exists_check FROM users WHERE account_number = acc_num;
      EXIT WHEN exists_check IS NULL;
    END LOOP;
    UPDATE users SET account_number = acc_num WHERE id = r.id;
  END LOOP;
END $$;

-- Make account_number NOT NULL for new rows
ALTER TABLE users ALTER COLUMN account_number SET NOT NULL;

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID NOT NULL REFERENCES users(id),
  recipient_id UUID NOT NULL REFERENCES users(id),
  amount DECIMAL(15, 2) NOT NULL CHECK (amount > 0),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS transactions_sender_idx ON transactions(sender_id);
CREATE INDEX IF NOT EXISTS transactions_recipient_idx ON transactions(recipient_id);
