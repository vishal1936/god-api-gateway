// src/components/Dashboard.jsx
import { useState } from 'react';
import { signOutUser } from '../supabaseClient';
import GodApiTester from './GodApiTester';

export default function Dashboard({ user, onLogout }) {
  const apiKey = user?.id;

  return (
    <div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2>Welcome, {user?.email}</h2>
            <p>Your unique API Key (User ID):</p>
            <div className="api-key-display">{apiKey}</div>
          </div>
          <button onClick={onLogout} className="secondary">
            Log Out
          </button>
        </div>
      </div>

      <GodApiTester apiKey={apiKey} />
    </div>
  );
}
