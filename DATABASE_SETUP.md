# Setup Instructions & Database Schema

## Quick Database Setup

Run this in your Supabase SQL Editor to set up the required tables:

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

## Project Structure

```
magic-pencil/
├── README.md                 # Main documentation
├── DATABASE_SETUP.md        # Database schema and SQL
├── backend/
│   ├── index.js             # Express server
│   ├── package.json
│   ├── .env.example
│   ├── db/
│   │   ├── supabaseClient.js
│   │   └── queries.js
│   ├── services/
│   │   ├── weatherService.js
│   │   ├── quotesService.js
│   │   └── userService.js
│   └── router/
│       └── serviceRouter.js
└── frontend/
    ├── package.json
    ├── index.html
    ├── vite.config.js
    ├── .env.example
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── supabaseClient.js
        └── components/
            ├── Auth.jsx
            ├── Dashboard.jsx
            └── GodApiTester.jsx
```

## Installation Steps

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your Supabase credentials
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
# Edit .env.local with your Supabase credentials
npm run dev
```

### 3. Database Setup

Copy and run the SQL schema in Supabase SQL Editor (see above).

## Environment Variables

### Backend (.env)
```
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_anon_key
SUPABASE_SERVICE_KEY=your_supabase_service_key
PORT=3001
NODE_ENV=development
```

### Frontend (.env.local)
```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_API_URL=http://localhost:3001
```

## Key Features Implemented

✅ Multi-tenant API gateway with single God API endpoint
✅ Clean service routing using registry pattern
✅ Supabase authentication (sign up/log in)
✅ API key management (user ID as API key)
✅ Request logging to database
✅ Mock services for weather, quotes, and user data
✅ Frontend dashboard for testing API
✅ Error handling and validation
✅ Scalable architecture for adding new services

## Core Design Pattern

The **Service Registry Pattern** used in `router/serviceRouter.js` makes it trivial to add new services without modifying the routing logic:

```javascript
const serviceRegistry = {
  weather: weatherService,
  quotes: quotesService,
  user: userService,
  // Just add new services here!
};
```

This demonstrates clean architecture and scalability.
