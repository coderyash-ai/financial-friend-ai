-- Create chat_messages table in Supabase
-- Run this in your Supabase SQL Editor after creating app_users table

CREATE TABLE IF NOT EXISTS chat_messages (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES app_users(id),
  user_email TEXT NOT NULL,
  question TEXT NOT NULL,
  response TEXT,
  created_at TEXT NOT NULL
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_chat_messages_user_email ON chat_messages(user_email);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON chat_messages(created_at);
CREATE INDEX IF NOT EXISTS idx_chat_messages_user_id ON chat_messages(user_id);

-- Add a comment to the table
COMMENT ON TABLE chat_messages IS 'Stores user questions and AI responses from chat sessions';

-- Verify the table was created
SELECT table_name, column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'chat_messages'
ORDER BY ordinal_position;