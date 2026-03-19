# API Testing Guide

## Quick Test Checklist

### Before Testing
- [ ] Backend running on port 3001
- [ ] Frontend running on port 3000
- [ ] Supabase credentials configured
- [ ] Database schema created (api_logs table)

## Testing Workflows

### 1. Frontend Authentication Flow

**Test Sign Up:**
1. Visit `http://localhost:3000`
2. Click "Need an account?"
3. Enter email: `test@example.com`
4. Enter password: `Test123!`
5. Click "Sign Up"
6. ✅ Should see your API key (user UUID) displayed

**Test Log In:**
1. Click "Already have an account?"
2. Use same credentials
3. ✅ Should see dashboard with API key

### 2. API Testing via Frontend Dashboard

**Test Weather Service:**
1. After logging in, scroll to "Test God API Endpoint"
2. Select Service: `weather`
3. Select Action: `get_today`
4. Keep Payload: `{}`
5. Click "Test API"
6. ✅ Should see response with temp, condition, etc.

**Test Quotes Service:**
1. Select Service: `quotes`
2. Select Action: `random`
3. Click "Test API"
4. ✅ Should see a random quote

**Test User Service:**
1. Select Service: `user`
2. Select Action: `get_profile`
3. Click "Test API"
4. ✅ Should see user profile data

### 3. API Testing via curl

**Get Your API Key First:**
1. Log in via frontend
2. Copy the API key displayed

**Test endpoint:**
```bash
export API_KEY="your-api-key-here"

# Test weather
curl -X POST http://localhost:3001/api/god \
  -H "Content-Type: application/json" \
  -d "{
    \"api_key\": \"$API_KEY\",
    \"service\": \"weather\",
    \"action\": \"get_today\",
    \"payload\": {}
  }"

# Expected response:
# {
#   "success": true,
#   "data": {
#     "temp": "25C",
#     "condition": "Sunny",
#     ...
#   },
#   "meta": {...}
# }
```

### 4. Database Logging Verification

**Check that logs are being recorded:**
1. Go to Supabase Dashboard
2. Click "SQL Editor"
3. Run this query:
```sql
SELECT * FROM api_logs 
ORDER BY timestamp DESC 
LIMIT 10;
```
4. ✅ Should see your API requests logged

### 5. Error Scenarios

**Test Invalid API Key:**
```bash
curl -X POST http://localhost:3001/api/god \
  -H "Content-Type: application/json" \
  -d '{
    "api_key": "invalid-key-12345",
    "service": "weather",
    "action": "get_today",
    "payload": {}
  }'
# ✅ Should return 401: Invalid API key
```

**Test Missing Service:**
```bash
curl -X POST http://localhost:3001/api/god \
  -H "Content-Type: application/json" \
  -d "{
    \"api_key\": \"$API_KEY\",
    \"service\": \"unknown_service\",
    \"action\": \"get_today\",
    \"payload\": {}
  }"
# ✅ Should return error with available services
```

**Test Missing Action:**
```bash
curl -X POST http://localhost:3001/api/god \
  -H "Content-Type: application/json" \
  -d "{
    \"api_key\": \"$API_KEY\",
    \"service\": \"weather\",
    \"action\": \"invalid_action\",
    \"payload\": {}
  }"
# ✅ Should return error with available actions
```

## Expected Outputs

### Successful Weather Request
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
    "timestamp": "2024-01-15T14:30:45.123Z"
  }
}
```

### Successful Quotes Request
```json
{
  "success": true,
  "data": {
    "quote": "Innovation distinguishes between a leader and a follower. - Steve Jobs",
    "author": "Steve Jobs"
  },
  "meta": {
    "service": "quotes",
    "action": "random",
    "timestamp": "2024-01-15T14:31:20.456Z"
  }
}
```

### Error Response (Invalid API Key)
```json
{
  "error": "Invalid API key",
  "success": false
}
```

### Error Response (Service Not Found)
```json
{
  "error": "Service 'unknown' not found",
  "available_services": ["weather", "quotes", "user"]
}
```

## Performance Testing

**Load testing the API:**
```bash
# Simple load test (10 requests)
for i in {1..10}; do
  curl -X POST http://localhost:3001/api/god \
    -H "Content-Type: application/json" \
    -d "{
      \"api_key\": \"$API_KEY\",
      \"service\": \"weather\",
      \"action\": \"get_today\",
      \"payload\": {}
    }" &
done
wait
```

## Integration Testing

**Test Complete User Journey:**
1. Sign up new user
2. Copy API key
3. Make API request via curl
4. Check logs in Supabase
5. Verify request was logged correctly
6. Log out
7. Try API request with old key
8. ✅ Should fail since user is logged out

## Monitoring

**Check backend logs:**
```bash
# Look for any errors or performance issues
# Backend should output:
# ✅ God API Gateway running on http://localhost:3001
```

**Check frontend console:**
- Open DevTools (F12)
- Check Console tab for any errors
- Check Network tab for API requests

**Check database:**
- Monitor api_logs table growth
- Check for slow queries
- Verify indexes are being used

## Debugging Tips

### Backend Issues
```javascript
// Add logging in index.js
console.log("Received request:", {
  api_key: req.body.api_key,
  service: req.body.service,
  action: req.body.action
});
```

### Frontend Issues
```javascript
// Check network requests in DevTools
// Check that VITE_API_URL is correct
// Verify Supabase credentials
console.log(import.meta.env.VITE_API_URL);
```

### Database Issues
```sql
-- Test database connection
SELECT NOW();

-- Check if tables exist
SELECT * FROM information_schema.tables WHERE table_name = 'api_logs';

-- Check if user exists
SELECT id, email FROM auth.users LIMIT 1;
```

## Known Limitations

- Mock services return hardcoded data
- No authentication on service handlers themselves
- Single server instance (horizontal scaling would require load balancer)
- No caching layer

## Next Steps After Testing

1. ✅ Verify all core functionality works
2. ✅ Check database logging is working
3. ✅ Test error handling
4. ✅ Clean up any console errors
5. ✅ Document your setup process
6. Ready to deploy!
