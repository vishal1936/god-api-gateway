// router/serviceRouter.js
// Import all services - easy to add more!
const weatherService = require("../services/weatherService");
const quotesService = require("../services/quotesService");
const userService = require("../services/userService");

// Registry pattern - clean way to add new services
const serviceRegistry = {
  weather: weatherService,
  quotes: quotesService,
  user: userService
};

/**
 * Route a request to the appropriate service and action
 * @param {string} service - The service name
 * @param {string} action - The action to perform
 * @param {object} payload - Additional data for the action
 * @returns {object} The response from the service
 */
const routeRequest = (service, action, payload = {}) => {
  // Validate service exists
  if (!serviceRegistry[service]) {
    return {
      error: `Service '${service}' not found`,
      available_services: Object.keys(serviceRegistry)
    };
  }

  // Get the service handler
  const serviceHandler = serviceRegistry[service];

  // Validate action exists in the service
  if (!serviceHandler[action]) {
    return {
      error: `Action '${action}' not found for service '${service}'`,
      available_actions: Object.keys(serviceHandler)
    };
  }

  // Execute the action and return the result
  try {
    return serviceHandler[action](payload);
  } catch (error) {
    return {
      error: `Error executing ${service}.${action}: ${error.message}`
    };
  }
};

module.exports = {
  routeRequest,
  serviceRegistry
};
