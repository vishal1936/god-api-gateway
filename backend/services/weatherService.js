// services/weatherService.js
const getToday = () => {
  return {
    temp: "25C",
    condition: "Sunny",
    humidity: "60%",
    location: "San Francisco"
  };
};

const getForecast = (payload) => {
  return {
    forecast: [
      { day: "Monday", temp: "24C", condition: "Cloudy" },
      { day: "Tuesday", temp: "26C", condition: "Sunny" },
      { day: "Wednesday", temp: "22C", condition: "Rainy" }
    ]
  };
};

module.exports = {
  get_today: getToday,
  get_forecast: getForecast
};
