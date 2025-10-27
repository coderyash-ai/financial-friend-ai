// Simple script to test Supabase table creation
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function testTable() {
  try {
    // First, let's just try to select from the table to see if it exists
    console.log('Testing table access...');
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .limit(1);

    if (error) {
      console.error('Table access error:', error);
      
      // Table doesn't exist, let's create it
      console.log('Attempting to create table...');
      const createResult = await supabase.rpc('exec_sql', {
        query: `
          CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            username TEXT NOT NULL UNIQUE,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            full_name TEXT NOT NULL,
            phone_number TEXT NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      });
      
      console.log('Create result:', createResult);
    } else {
      console.log('✅ Table exists and accessible:', data);
    }
    
  } catch (err) {
    console.error('Test error:', err);
  }
}

testTable();