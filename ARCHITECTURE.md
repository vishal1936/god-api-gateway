# Architecture Overview

## System Design

```
┌─────────────┐         ┌──────────────┐         ┌──────────────────┐
│   React     │         │  Express     │         │    Supabase      │
│  Frontend   │◄────────│  Backend     │────────►│   PostgreSQL     │
│  (Port 3000)│  HTTP   │  (Port 3001) │  SQL    │                  │
└─────────────┘         └──────────────┘         └──────────────────┘
      │                         │
      │ Supabase Auth          │ Supabase JS SDK
      │                         │
      └───────────────┬─────────┘
                      │
                 Auth Tokens
                   User IDs
```

## Request Flow

### 1. Authentication Flow
```
User Signs Up/Logs In
        ↓
Supabase Auth (email/password)
        ↓
JWT Token + User ID stored in browser
        ↓
Frontend displays User ID as API Key
```

### 2. API Request Flow
```
Frontend sends: {api_key, service, action, payload}
        ↓
Backend validates API key (checks Supabase)
        ↓
Router identifies service + action
        ↓
Service handler returns data
        ↓
Request logged to api_logs table
        ↓
Response sent to frontend
```

## Core Components

### Backend Structure

#### 1. **index.js** - Express Server
- Main server setup with CORS and JSON middleware
- Single POST endpoint: `/api/god`
- Health check endpoint: `GET /health`
- Error handling middleware
- Request validation and logging coordination

#### 2. **router/serviceRouter.js** - The Brain
**This is the key differentiator!** Uses the **Registry Pattern** for clean routing:

```javascript
const serviceRegistry = {
  weather: weatherService,
  quotes: quotesService,
  user: userService
};

routeRequest(service, action, payload) {
  // Validate service exists
  // Validate action exists
  // Execute action
  // Handle errors
}
```

**Why this design?**
- **Extensible**: Add new services by just adding to the registry
- **No if/else chains**: Clean and maintainable
- **Easy to test**: Can mock services easily
- **Scalable**: Can move to a database or config file for dynamic loading

#### 3. **db/supabaseClient.js** - Supabase Connection
- Initializes Supabase client with service role key
- Uses service key for server-side operations only
- Handles credential validation

#### 4. **db/queries.js** - Database Operations
- `getUserByID()`: Validates API key against auth.users
- `logApiRequest()`: Inserts record into api_logs
- `getUserLogs()`: Retrieves user's API history

#### 5. **services/** - Business Logic
Each service is a module with action handlers:

```javascript
// services/weatherService.js
module.exports = {
  get_today: (payload) => ({ temp: "25C", ... }),
  get_forecast: (payload) => ({ forecast: [...] })
};
```

Service handlers are pure functions that:
- Take a payload
- Return JSON data
- Don't handle HTTP (decoupled from Express)
- Can be unit tested independently

### Frontend Structure

#### 1. **supabaseClient.js** - Auth Utilities
Wrapper around Supabase JS SDK:
- `signUpUser()` / `signInUser()`
- `signOutUser()`
- `getCurrentUser()`
- `onAuthStateChange()` - for real-time auth updates

#### 2. **App.jsx** - Main Component
- Handles authentication state management
- Routes between Auth and Dashboard components
- Manages user session

#### 3. **components/Auth.jsx** - Authentication UI
- Sign up / Log in form
- Error handling
- Form validation

#### 4. **components/Dashboard.jsx** - Authenticated Area
- Displays user email
- Shows API key (user ID)
- Includes GodApiTester component

#### 5. **components/GodApiTester.jsx** - API Testing UI
- Dropdown to select service and action
- JSON payload editor
- Real-time API testing
- Response display
- Curl example generator

## Database Schema

### Users Table (Supabase Auth)
```
auth.users
├── id (UUID, PK)
├── email (VARCHAR)
├── encrypted_password
├── created_at
└── ... (other auth fields)
```

### API Logs Table
```
api_logs
├── id (BIGSERIAL, PK)
├── user_id (UUID, FK → auth.users.id)
├── service (VARCHAR 100)
├── action (VARCHAR 100)
├── timestamp (TIMESTAMP with TZ)
└── created_at (TIMESTAMP with TZ)

Indexes:
├── idx_api_logs_user_id - Fast user lookups
├── idx_api_logs_timestamp - Time-based queries
└── idx_api_logs_service_action - Service analytics
```

## Data Flow Examples

### Example 1: Get Today's Weather

```
Frontend → Body: {
  api_key: "user-123-uuid",
  service: "weather",
  action: "get_today",
  payload: {}
}
    ↓
Backend receives request
    ↓
Validate API key:
  SELECT * FROM auth.users WHERE id = "user-123-uuid"
  ✓ User found
    ↓
Route to service:
  serviceRegistry["weather"]["get_today"]({})
    ↓
Execute handler:
  return { temp: "25C", condition: "Sunny", ... }
    ↓
Log request (async):
  INSERT INTO api_logs (user_id, service, action, timestamp)
  VALUES ("user-123-uuid", "weather", "get_today", NOW())
    ↓
Frontend ← Response: {
  success: true,
  data: { temp: "25C", ... },
  meta: { service: "weather", action: "get_today", timestamp: "..." }
}
```

## Security Model

### API Key Validation
1. Client sends API key (their user UUID)
2. Backend queries Supabase to verify user exists
3. User record found → request valid
4. User record not found → 401 Unauthorized

### Service Role Key
- Only stored on backend (.env)
- Used for server-side database operations
- Never exposed to frontend
- Allows inserting logs on behalf of users

### Row Level Security
- `api_logs` table has RLS enabled
- Policies restrict users to viewing their own logs
- Prevents data leakage between tenants

## Extensibility Points

### Adding a New Service

1. Create `backend/services/myService.js`:
```javascript
module.exports = {
  my_action: (payload) => ({ result: "..." })
};
```

2. Register in `router/serviceRouter.js`:
```javascript
const myService = require("../services/myService");
const serviceRegistry = {
  // ... existing services
  myservice: myService
};
```

3. Update frontend `GodApiTester.jsx`:
```javascript
const SERVICES = {
  // ... existing services
  myservice: {
    my_action: "My action description"
  }
};
```

### Adding Database Logging

1. Create new query in `db/queries.js`
2. Call from backend handler
3. Data persists to Supabase PostgreSQL

## Deployment Considerations

### Backend Deployment (e.g., Vercel, Heroku, Railway)
```bash
# Deploy with environment variables:
SUPABASE_URL=...
SUPABASE_SERVICE_KEY=...
PORT=process.env.PORT (for platform requirement)
```

### Frontend Deployment (e.g., Vercel, Netlify)
```bash
# Deploy with environment variables:
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
VITE_API_URL=https://your-backend.com
```

## Performance Optimizations

### Current Optimizations
- Async logging (non-blocking)
- Database indexes on frequently queried columns
- RLS policies for fast authorization checks

### Potential Enhancements
- Cache service handlers
- Add request rate limiting
- Implement request batching
- Use connection pooling for database
- Add CDN for frontend assets

## Testing Strategy

### Backend Testing
```javascript
// Test service handlers independently
const result = weatherService.get_today({});
assert(result.temp !== undefined);

// Test routing logic
const result = routeRequest("weather", "get_today");
assert(result.error === undefined);

// Test with invalid service
const result = routeRequest("unknown", "action");
assert(result.error !== undefined);
```

### Frontend Testing
- Test Auth component (sign up/login flows)
- Test Dashboard rendering with user data
- Test GodApiTester API calls
- Test error scenarios (invalid API key, etc.)

## Error Handling

### Backend Errors
- **400**: Missing required fields, invalid JSON
- **401**: Invalid API key
- **404**: Service/action not found
- **500**: Internal server error with message

### Frontend Errors
- Display error messages to user
- Prevent form submission on validation errors
- Graceful degradation if backend is unavailable
