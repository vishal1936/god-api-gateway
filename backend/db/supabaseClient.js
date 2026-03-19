// db/supabaseClient.js
const { createClient } = require("@supabase/supabase-js");
require("dotenv").config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error(
    "Missing Supabase credentials. Check your .env file."
  );
  process.exit(1);
}

// Use service key for server-side operations (logging)
const supabase = createClient(supabaseUrl, supabaseServiceKey);

module.exports = supabase;
