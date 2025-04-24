// Script to check profile role for kushal@metasage.ai
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Get Supabase URL and key from environment variables
const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.REACT_APP_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Supabase URL and key must be set in environment variables');
  process.exit(1);
}

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkProfile() {
  try {
    // Query profiles table for kushal@metasage.ai
    const { data, error } = await supabase
      .from('profiles')
      .select('email, role, id')
      .eq('email', 'kushal@metasage.ai');

    if (error) {
      console.error('Error querying profiles:', error);
      return;
    }

    console.log('Profile data for kushal@metasage.ai:', data);
  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

checkProfile();
