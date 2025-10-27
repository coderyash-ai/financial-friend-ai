-- Complete SQL to create the proper users table structure for our app
-- Run this in your Supabase SQL Editor

-- First, drop the existing table if needed (optional, only if you want to start fresh)
-- DROP TABLE IF EXISTS users;

-- Create the complete users table that matches our application needs
CREATE TABLE IF NOT EXISTS app_users (
  id SERIAL PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_verified BOOLEAN DEFAULT FALSE
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_app_users_email ON app_users(email);
CREATE INDEX IF NOT EXISTS idx_app_users_phone ON app_users(phone_number);
CREATE INDEX IF NOT EXISTS idx_app_users_username ON app_users(username);

-- Enable Row Level Security (optional)
-- ALTER TABLE app_users ENABLE ROW LEVEL SECURITY;

-- Create a policy to allow all operations for now (you can restrict this later)
-- CREATE POLICY "Allow all operations" ON app_users FOR ALL USING (true);