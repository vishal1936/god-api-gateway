const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const logApiRequest = async (user_id, service, action) => {
  try {
    await supabase.from("api_logs").insert([
      { user_id, service, action }
    ]);
  } catch (err) {
    console.error("Logging error:", err.message);
  }
};

module.exports = { logApiRequest };