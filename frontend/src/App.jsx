// src/App.jsx
import { useState, useEffect } from 'react';
import { getCurrentUser, signOutUser, onAuthStateChange } from './supabaseClient';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const checkAuth = async () => {
      const { user: currentUser } = await getCurrentUser();
      setUser(currentUser);
      setLoading(false);
    };

    checkAuth();

    // Listen for auth changes
    const { data: { subscription } } = onAuthStateChange((event, session) => {
      setUser(session?.user || null);
    });

    return () => subscription?.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await signOutUser();
    setUser(null);
  };

  if (loading) {
    return (
      <div className="container">
        <div className="header">
          <h1>Loading...</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="header">
        <h1>🔮 God API Gateway</h1>
        <p>Multi-tenant API gateway for all your services</p>
      </div>

      {user ? (
        <Dashboard user={user} onLogout={handleLogout} />
      ) : (
        <Auth />
      )}
    </div>
  );
}

export default App;
