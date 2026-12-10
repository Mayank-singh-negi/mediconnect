import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import DoctorDashboard from './mediconnect_doctor_dashboard.tsx';
import './doctor-dashboard.css';

const SESSION_KEY = 'mediconnect.auth';
const API_URL = 'http://localhost:3000';

function DoctorDashboardApp() {
  const [session, setSession] = useState(null);

  useEffect(() => {
    let active = true;

    try {
      const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
      if (!saved?.token || saved.user?.role !== 'doctor') {
        setSession(null);
        return undefined;
      }

      fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${saved.token}` },
      })
        .then(async (response) => {
          if (!response.ok) throw new Error(`Session validation failed (${response.status}).`);
          return response.json();
        })
        .then((user) => {
          if (!active) return;
          if (user.role !== 'doctor') {
            sessionStorage.removeItem(SESSION_KEY);
            setSession(null);
            return;
          }
          const restored = { ...saved, user };
          sessionStorage.setItem(SESSION_KEY, JSON.stringify(restored));
          setSession(restored);
        })
        .catch((error) => {
          if (!active) return;
          console.error('Unable to restore doctor session:', error);
          sessionStorage.removeItem(SESSION_KEY);
          setSession(null);
        });
    } catch (error) {
      console.error('Unable to read saved doctor session:', error);
      sessionStorage.removeItem(SESSION_KEY);
      setSession(null);
    }

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const rootElement = document.querySelector('#doctor-dashboard-root');
    if (rootElement) rootElement.hidden = !session;
    document.body.classList.toggle('dashboard-active', Boolean(session));
    return () => {
      document.body.classList.remove('dashboard-active');
      if (rootElement) rootElement.hidden = true;
    };
  }, [session]);

  useEffect(() => {
    const handleAuthenticated = (event) => {
      if (event.detail?.role !== 'doctor') return;
      const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
      if (saved?.token) setSession(saved);
    };

    window.addEventListener('mediconnect:doctor-authenticated', handleAuthenticated);
    return () => window.removeEventListener('mediconnect:doctor-authenticated', handleAuthenticated);
  }, []);

  return (
    <div className="doctor-dashboard-app">
      {session && <DoctorDashboard />}
    </div>
  );
}

const rootElement = document.querySelector('#doctor-dashboard-root');
if (rootElement) {
  rootElement.reactRoot ||= createRoot(rootElement);
  rootElement.reactRoot.render(<DoctorDashboardApp />);
}
