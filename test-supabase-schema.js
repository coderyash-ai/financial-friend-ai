// Test script to check Supabase table schema
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkSchema() {
  try {
    // Try to insert a test record to see what fields are expected
    console.log('Testing insert to understand schema...');
    
    const { data, error } = await supabase
      .from('users')
      .insert([{
        name: 'Test User',
        email: 'test@example.com'
      }])
      .select();

    if (error) {
      console.log('Insert error (this helps us understand the schema):', error);
    } else {
      console.log('Insert successful:', data);
      
      // Clean up the test record
      if (data && data[0]) {
        await supabase.from('users').delete().eq('id', data[0].id);
        console.log('Test record cleaned up');
      }
    }
  } catch (err) {
    console.error('Test error:', err);
  }
}

checkSchema();