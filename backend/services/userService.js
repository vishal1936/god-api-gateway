// services/userService.js
const getProfile = (payload) => {
  return {
    id: "user-123",
    name: "John Doe",
    email: "john@example.com",
    created_at: "2024-01-15T10:30:00Z"
  };
};

const getStats = (payload) => {
  return {
    total_requests: 1250,
    api_calls_today: 45,
    member_since: "Jan 2024"
  };
};

module.exports = {
  get_profile: getProfile,
  get_stats: getStats
};
