import React, { useCallback, useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Protected from './components/Protected';
import Layout from './components/Layout';
import WaterIntro from './components/WaterIntro';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import { Sites, Devices } from './pages/Management';
import Alerts from './pages/Alerts';
import Readings from './pages/Readings';
import Profile from './pages/Profile';
import { useAuth } from './context/AuthContext';
import { initWaterSpill } from './utils/waterSpill';

function Home() {
  const { user } = useAuth();
  return user ? <Navigate to="/" replace /> : <Navigate to="/login" replace />;
}

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const handleIntroDone = useCallback(() => setShowIntro(false), []);

  useEffect(() => {
    const cleanup = initWaterSpill();
    return cleanup;
  }, []);

  return (
    <>
      {showIntro && <WaterIntro onDone={handleIntroDone} />}
      <div className={!showIntro ? 'app-ready-shell' : ''}>
        <Routes>
          <Route path="/login" element={<Auth />} />
          <Route path="/register" element={<Auth mode="register" />} />
          <Route
            path="/"
            element={
              <Protected>
                <Layout />
              </Protected>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="sites" element={<Sites />} />
            <Route path="devices" element={<Devices />} />
            <Route path="alerts" element={<Alerts />} />
            <Route path="readings" element={<Readings />} />
            <Route path="profile" element={<Profile />} />
          </Route>
          <Route path="*" element={<Home />} />
        </Routes>
      </div>
    </>
  );
}
