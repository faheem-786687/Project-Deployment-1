import React from 'react';
import { Navigate } from 'react-router-dom';
import { Droplets, LoaderCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="brandmark" style={{ width: 52, height: 52, borderRadius: 16 }}>
          <Droplets size={26} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <LoaderCircle size={16} className="spin" />
          Loading AquaGuard…
        </div>
      </div>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
}
