import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client with service role key for server-side operations
const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Test database connection and table structure
async function testDatabase() {
  try {
    // Test basic connection by trying to access the app_users table
    const { data, error } = await supabase
      .from('app_users')
      .select('*')
      .limit(1);

    if (error) {
      console.log('⚠️ app_users table not found. Please create it with this SQL:');
      console.log(`
-- Run this in your Supabase SQL Editor:
CREATE TABLE app_users (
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

CREATE TABLE chat_messages (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES app_users(id),
  user_email TEXT NOT NULL,
  full_name TEXT,
  question TEXT NOT NULL,
  response TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX idx_app_users_email ON app_users(email);
CREATE INDEX idx_app_users_phone ON app_users(phone_number);
CREATE INDEX idx_app_users_username ON app_users(username);
CREATE INDEX idx_chat_messages_user_email ON chat_messages(user_email);
CREATE INDEX idx_chat_messages_created_at ON chat_messages(created_at);
`);
    } else {
      console.log('✅ app_users table is accessible');
      if (data && data.length > 0) {
        console.log(`📊 Found ${data.length} existing users in app_users table`);
      }
    }
  } catch (err) {
    console.log('⚠️ Database connection test failed:', err.message);
  }
}

// Test on startup
testDatabase();

console.log('✅ Supabase client initialized successfully');