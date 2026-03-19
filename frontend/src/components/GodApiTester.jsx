// src/components/GodApiTester.jsx
import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const SERVICES = {
  weather: {
    get_today: 'Get today weather',
    get_forecast: 'Get weather forecast'
  },
  quotes: {
    random: 'Get random quote',
    all: 'Get all quotes'
  },
  user: {
    get_profile: 'Get user profile',
    get_stats: 'Get user stats'
  }
};

export default function GodApiTester({ apiKey }) {
  const [selectedService, setSelectedService] = useState('weather');
  const [selectedAction, setSelectedAction] = useState('get_today');
  const [payload, setPayload] = useState('{}');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTestApi = async (e) => {
    e.preventDefault();
    setError('');
    setResponse('');
    setLoading(true);

    try {
      let parsedPayload = {};
      try {
        parsedPayload = JSON.parse(payload);
      } catch (e) {
        throw new Error('Invalid JSON payload');
      }

      const response = await fetch(`${API_URL}/api/god`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          api_key: apiKey,
          service: selectedService,
          action: selectedAction,
          payload: parsedPayload
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'API request failed');
      } else {
        setResponse(JSON.stringify(data, null, 2));
      }
    } catch (err) {
      setError(err.message || 'Failed to make API request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Test God API Endpoint</h2>
      <p>Make a request to the God API using your api_key. The endpoint will route your request to the appropriate service.</p>

      <form onSubmit={handleTestApi}>
        <div className="form-group">
          <label>API Key</label>
          <input type="text" value={apiKey} disabled />
        </div>

        <div className="grid">
          <div className="form-group">
            <label>Service</label>
            <select
              value={selectedService}
              onChange={(e) => {
                setSelectedService(e.target.value);
                setSelectedAction(Object.keys(SERVICES[e.target.value])[0]);
              }}
              disabled={loading}
            >
              {Object.keys(SERVICES).map((service) => (
                <option key={service} value={service}>
                  {service}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Action</label>
            <select
              value={selectedAction}
              onChange={(e) => setSelectedAction(e.target.value)}
              disabled={loading}
            >
              {Object.entries(SERVICES[selectedService]).map(([action, label]) => (
                <option key={action} value={action}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Payload (JSON)</label>
          <textarea
            value={payload}
            onChange={(e) => setPayload(e.target.value)}
            rows="4"
            disabled={loading}
            placeholder="{}"
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Testing...' : 'Test API'}
        </button>
      </form>

      {error && <div className="error">{error}</div>}

      {response && (
        <div>
          <h3 style={{ marginTop: '20px', marginBottom: '10px' }}>Response:</h3>
          <div className="response-box">{response}</div>
        </div>
      )}

      <div className="code-section" style={{ marginTop: '20px' }}>
        <strong>Example curl request:</strong>
        <pre>{`curl -X POST http://localhost:3001/api/god \\
  -H "Content-Type: application/json" \\
  -d '{
    "api_key": "${apiKey}",
    "service": "${selectedService}",
    "action": "${selectedAction}",
    "payload": ${payload}
  }'`}</pre>
      </div>
    </div>
  );
}
