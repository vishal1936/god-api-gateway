# 🔮 God API Gateway - Multi-Tenant API Gateway

A modern, scalable multi-tenant API gateway that routes requests from multiple services through a single endpoint. Built with React, Node.js/Express, and Supabase.

## 📋 Overview

This project implements a "God API" pattern where clients send a single payload containing:
- Their API key (tenant identifier)
- The service they want to access
- The action they want to perform
- Any additional payload data

The gateway validates the API key, routes the request to the appropriate service, logs the request, and returns the response.

## 🚀 Quick Start

### Prerequisites

- Node.js 16+ and npm
- A Supabase project (free tier at https://supabase.com)
- Git

### 1. Set Up Supabase

1. Create a new Supabase project at https://supabase.com
2. Navigate to the SQL Editor
3. Run the following SQL commands to set up your database:

```sql
-- Create the api_logs table
CREATE TABLE api_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  service VARCHAR(100) NOT NULL,
  action VARCHAR(100) NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX idx_api_logs_user_id ON api_logs (user_id);
CREATE INDEX idx_api_logs_timestamp ON api_logs (timestamp DESC);
CREATE INDEX idx_api_logs_service_action ON api_logs (service, action);

-- Enable Row Level Security
ALTER TABLE api_logs ENABLE ROW LEVEL SECURITY;

-- Create a policy to allow users to see only their own logs
CREATE POLICY "Users can view their own logs" ON api_logs
  FOR SELECT
  USING (auth.uid() = user_id);
```

4. Get your credentials from **Settings > API**:
   - `SUPABASE_URL`: Your project URL
   - `SUPABASE_ANON_KEY`: The anon/public key
   - `SUPABASE_SERVICE_KEY`: The service role key (needed for server-side operations)

### 2. Set Up Backend

```bash
cd backend
npm install

# Create .env file
cp .env.example .env

# Edit .env with your Supabase credentials
# SUPABASE_URL=your_url
# SUPABASE_KEY=your_anon_key
# SUPABASE_SERVICE_KEY=your_service_key
# PORT=3001
```

**Run the backend:**
```bash
npm run dev
# or for production
npm start
```

The backend will start on `http://localhost:3001`

### 3. Set Up Frontend

```bash
cd frontend
npm install

# Create .env.local file
cp .env.example .env.local

# Edit .env.local with your Supabase credentials
# VITE_SUPABASE_URL=your_url
# VITE_SUPABASE_ANON_KEY=your_anon_key
# VITE_API_URL=http://localhost:3001
```

**Run the frontend:**
```bash
npm run dev
```

The frontend will start on `http://localhost:3000`

## 🔑 User Flow

1. **Sign Up/Log In**: User creates an account or logs in using Supabase Auth
2. **Get API Key**: The user's unique ID is displayed as their API key
3. **Test the API**: Use the dashboard to send requests to the God API
4. **View Logs**: All API requests are logged in the `api_logs` table and tied to the user

## 📡 API Endpoints

### Health Check
```
GET /health
```

Response:
```json
{
  "status": "OK",
  "message": "God API Gateway is running"
}
```

### God API (Main Endpoint)
```
POST /api/god
```

**Request Body:**
```json
{
  "api_key": "user-uuid",
  "service": "weather",
  "action": "get_today",
  "payload": {}
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "temp": "25C",
    "condition": "Sunny",
    "humidity": "60%",
    "location": "San Francisco"
  },
  "meta": {
    "service": "weather",
    "action": "get_today",
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

## 🎯 Available Services

### Weather Service
- `get_today`: Get today's weather
- `get_forecast`: Get weather forecast

### Quotes Service
- `random`: Get a random quote
- `all`: Get all quotes

### User Service
- `get_profile`: Get user profile information
- `get_stats`: Get user statistics

## 🏗️ Architecture

### Backend Structure

```
backend/
├── index.js                 # Express server & main endpoints
├── db/
│   ├── supabaseClient.js   # Supabase client initialization
│   └── queries.js          # Database queries (getUserByID, logApiRequest)
├── services/
│   ├── weatherService.js   # Weather service handlers
│   ├── quotesService.js    # Quotes service handlers
│   └── userService.js      # User service handlers
└── router/
    └── serviceRouter.js    # Service routing logic (the core!)
```

### Key Design Patterns

**Service Registry Pattern** (`router/serviceRouter.js`):
- Services are registered in a dictionary, making it easy to add new services
- No massive if/else chains
- The `routeRequest` function handles validation and routing
- Easy to extend: just add a new service file and register it

```javascript
const serviceRegistry = {
  weather: weatherService,
  quotes: quotesService,
  user: userService
  // Add more services here!
};
```

**Why This Matters**:
- To add a new service, you only need to:
  1. Create a new service file in `services/`
  2. Add it to the `serviceRegistry`
  3. The routing logic automatically handles everything else!

### Frontend Structure

```
frontend/
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── index.css
│   ├── supabaseClient.js   # Supabase auth utilities
│   └── components/
│       ├── Auth.jsx         # Sign up/login
│       ├── Dashboard.jsx    # User dashboard
│       └── GodApiTester.jsx # API testing interface
└── index.html
```

## 📝 Database Schema

The `api_logs` table tracks every API request:

| Column | Type | Description |
|--------|------|-------------|
| id | BIGSERIAL | Primary key |
| user_id | UUID | Foreign key to auth.users |
| service | VARCHAR(100) | Service name (e.g., "weather") |
| action | VARCHAR(100) | Action name (e.g., "get_today") |
| timestamp | TIMESTAMP | Request timestamp with timezone |
| created_at | TIMESTAMP | Record creation timestamp |

**Indexes**:
- `idx_api_logs_user_id`: For fast lookups by user
- `idx_api_logs_timestamp`: For time-based queries
- `idx_api_logs_service_action`: For analytics on service usage

## 🔐 Authentication Flow

1. **Frontend**: User signs up/logs in via Supabase Auth (React SDK)
2. **Backend**: API key is the user's UUID from Supabase
3. **Verification**: Backend queries Supabase to verify the API key belongs to a valid user
4. **Logging**: After verification, the request is logged with the user_id

## 💻 Example Usage

### Using curl:
```bash
curl -X POST http://localhost:3001/api/god \
  -H "Content-Type: application/json" \
  -d '{
    "api_key": "YOUR_USER_ID_HERE",
    "service": "weather",
    "action": "get_today",
    "payload": {}
  }'
```

### Using JavaScript/Fetch:
```javascript
const response = await fetch('http://localhost:3001/api/god', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    api_key: 'YOUR_USER_ID_HERE',
    service: 'weather',
    action: 'get_today',
    payload: {}
  })
});

const data = await response.json();
console.log(data);
```

## 🧪 Testing

### Via Frontend Dashboard
1. Sign up/log in
2. Copy your API Key
3. Use the "Test God API Endpoint" form
4. Select a service and action
5. Click "Test API"

### Via Command Line
```bash
# Get your user ID from Supabase or the frontend dashboard
export API_KEY="your-user-id"

# Test weather service
curl -X POST http://localhost:3001/api/god \
  -H "Content-Type: application/json" \
  -d "{\"api_key\": \"$API_KEY\", \"service\": \"weather\", \"action\": \"get_today\", \"payload\": {}}"

# Test quotes service
curl -X POST http://localhost:3001/api/god \
  -H "Content-Type: application/json" \
  -d "{\"api_key\": \"$API_KEY\", \"service\": \"quotes\", \"action\": \"random\", \"payload\": {}}"
```

## 🔧 Adding a New Service

Want to add a new service? Here's how:

1. **Create the service file** (`backend/services/myService.js`):
```javascript
const myAction = (payload) => {
  return { result: "Hello from my service!" };
};

module.exports = {
  my_action: myAction
};
```

2. **Register it** in `backend/router/serviceRouter.js`:
```javascript
const myService = require("../services/myService");

const serviceRegistry = {
  weather: weatherService,
  quotes: quotesService,
  user: userService,
  myservice: myService  // Add this line
};
```

3. **Done!** Your service is now available:
```bash
curl -X POST http://localhost:3001/api/god \
  -H "Content-Type: application/json" \
  -d '{
    "api_key": "YOUR_USER_ID",
    "service": "myservice",
    "action": "my_action",
    "payload": {}
  }'
```

## 📊 Monitoring & Logs

View API logs in Supabase:

1. Go to your Supabase project
2. Navigate to **SQL Editor**
3. Run this query:

```sql
-- Get all logs for a specific user
SELECT * FROM api_logs
WHERE user_id = 'USER_UUID_HERE'
ORDER BY timestamp DESC;

-- Get logs aggregated by service
SELECT 
  service,
  action,
  COUNT(*) as count,
  MAX(timestamp) as last_used
FROM api_logs
GROUP BY service, action
ORDER BY count DESC;

-- Get request volume over time
SELECT 
  DATE(timestamp) as date,
  COUNT(*) as request_count
FROM api_logs
GROUP BY DATE(timestamp)
ORDER BY date DESC;
```

## 🚨 Error Handling

The API returns appropriate HTTP status codes:

- **400**: Missing required fields or invalid JSON
- **401**: Invalid API key
- **404**: Service or action not found
- **500**: Internal server error

Example error response:
```json
{
  "error": "Service 'unknown' not found",
  "available_services": ["weather", "quotes", "user"]
}
```

## 🔐 Security Considerations

- API keys are user IDs verified against Supabase
- Database queries use parameterized statements (Supabase SDK handles this)
- CORS is configured to allow frontend requests
- Environment variables protect sensitive credentials
- Service role key is only used server-side for logging

## 📚 Tech Stack

- **Frontend**: React 18, Vite, Supabase JS SDK
- **Backend**: Node.js, Express, Supabase JS SDK
- **Database**: PostgreSQL (via Supabase)
- **Auth**: Supabase Auth
- **Styling**: CSS (included in index.css)

## 🤝 Contributing

To extend this project:

1. Add new services in `backend/services/`
2. Register them in `backend/router/serviceRouter.js`
3. Update the frontend component to allow testing new services
4. Add comprehensive logging and error handling

## 📄 License

MIT

## ❓ Troubleshooting

### "Invalid API key" error
- Make sure you're using the correct API key (your Supabase user ID)
- Verify your Supabase credentials in the backend `.env` file
- Check that the user exists in Supabase Auth

### CORS errors
- Backend CORS is configured to accept requests from localhost
- For production, update the CORS configuration in `index.js`

### Connection refused
- Ensure both frontend (port 3000) and backend (port 3001) are running
- Check that ports are not already in use
- Verify `VITE_API_URL` in frontend `.env.local` points to correct backend URL

### "database connection error"
- Verify `SUPABASE_URL` and `SUPABASE_SERVICE_KEY` in backend `.env`
- Check your Supabase project is running
- Ensure the `api_logs` table exists (run the SQL schema)

## 🎯 Next Steps

To make this production-ready, consider:

1. Add request validation middleware
2. Implement rate limiting
3. Add request/response encryption
4. Create comprehensive API documentation (OpenAPI/Swagger)
5. Add metrics and monitoring with services like Datadog
6. Implement request queueing for high-volume traffic
7. Add service-specific authentication tokens
8. Create admin dashboard for log analysis

---

Good luck with your assignment! Don't stress—just show that the core functionality works and the code is clean and maintainable. 🚀
