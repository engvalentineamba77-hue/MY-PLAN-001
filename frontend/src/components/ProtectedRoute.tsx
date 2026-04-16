import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  // Hard timeout — if auth hasn't resolved in 6s, treat as unauthenticated
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (!isLoading) return;
    const t = setTimeout(() => setTimedOut(true), 6000);
    return () => clearTimeout(t);
  }, [isLoading]);

  // Still loading and not timed out — show branded splash
  if (isLoading && !timedOut) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-4" role="status" aria-live="polite">
        <div className="text-center max-w-xs">
          <div className="text-yellow-500 text-4xl font-black tracking-widest mb-2">VALION</div>
          <div className="text-yellow-500 text-xs font-semibold tracking-widest mb-6 opacity-80">LIFE STRATEGY</div>
          <div className="w-10 h-10 border-2 border-yellow-500/30 border-t-yellow-500 rounded-full animate-spin mx-auto mb-6" />
          <p className="text-gray-300 text-sm leading-relaxed">Loading your strategy workspace — one moment while we prepare your dashboard.</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
