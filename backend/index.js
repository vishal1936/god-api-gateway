const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { routeRequest } = require("./router/serviceRouter");
const { logApiRequest } = require("./db/queries");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Health
app.get("/health", (req, res) => {
  res.json({ status: "OK" });
});

// ✅ GOD API
app.post("/api/god", async (req, res) => {
  const { api_key, service, action, payload } = req.body;

  // basic validation
  if (!api_key || !service || !action) {
    return res.status(400).json({ error: "Missing fields" });
  }

  try {
    // ❌ NO getUserByID

    const result = routeRequest(service, action, payload || {});

    // logging
    await logApiRequest(api_key, service, action);

    res.json({
      success: true,
      data: result,
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// start
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});