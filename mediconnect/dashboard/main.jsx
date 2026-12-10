import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import BookAppointment from './BookAppointment.jsx';
import HealthRecordsVault from './HealthRecordsVault.jsx';
import PatientDashboard from './PatientDashboard.jsx';
import Prescriptions from './Prescriptions.jsx';
import Profile from './Profile.jsx';
import Reminders from './Reminders.jsx';
import './dashboard.css';

const SESSION_KEY = 'mediconnect.auth';
const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '');

const screens = {
  Overview: PatientDashboard,
  Appointments: BookAppointment,
  Prescriptions,
  'Health records': HealthRecordsVault,
  Reminders,
  Profile,
};

function DashboardApp() {
  const [session, setSession] = useState(null);
  const [page, setPage] = useState('Overview');

  useEffect(() => {
    let active = true;
    try {
      const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
      if (!saved?.token || saved.user?.role !== 'patient') return undefined;

      fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${saved.token}` },
      }).then((response) => {
        if (!response.ok) throw new Error(`Session validation failed (${response.status}).`);
        return response.json();
      }).then((user) => {
        if (!active) return;
        const restored = { ...saved, user };
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(restored));
        setSession(restored);
      }).catch((error) => {
        console.error('Unable to restore patient session:', error);
        sessionStorage.removeItem(SESSION_KEY);
      });
    } catch (error) {
      console.error('Unable to read saved patient session:', error);
      sessionStorage.removeItem(SESSION_KEY);
    }

    return () => { active = false; };
  }, []);

  useEffect(() => {
    const handleAuthenticated = (event) => {
      const user = event.detail;
      if (user?.role !== 'patient') return;
      const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
      if (!saved?.token) return;
      setPage('Overview');
      setSession(saved);
    };
    const handleNavigation = (event) => {
      if (screens[event.detail]) setPage(event.detail);
    };
    window.addEventListener('mediconnect:patient-authenticated', handleAuthenticated);
    window.addEventListener('mediconnect:dashboard-nav', handleNavigation);
    return () => {
      window.removeEventListener('mediconnect:patient-authenticated', handleAuthenticated);
      window.removeEventListener('mediconnect:dashboard-nav', handleNavigation);
    };
  }, []);

  useEffect(() => {
    const rootElement = document.querySelector('#patient-dashboard-root');
    if (rootElement) rootElement.hidden = !session;
    document.body.classList.toggle('dashboard-active', Boolean(session));
    return () => {
      document.body.classList.remove('dashboard-active');
      if (rootElement) rootElement.hidden = true;
    };
  }, [session]);

  const logout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setSession(null);
    setPage('Overview');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const Screen = screens[page] || PatientDashboard;
  const screenProps = page === 'Profile' || page === 'Overview' ? { user: session?.user } : {};

  return (
    <div className="patient-dashboard-app">
      {session && (
        <>
          <Screen {...screenProps} onLogout={logout} />
        </>
      )}
    </div>
  );
}

const rootElement = document.querySelector('#patient-dashboard-root');
if (rootElement) {
  rootElement.reactRoot ||= createRoot(rootElement);
  rootElement.reactRoot.render(<DashboardApp />);
}
