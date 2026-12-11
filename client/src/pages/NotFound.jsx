/**
 * @fileoverview 404 Not Found page
 * @module pages/NotFound
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Flourish, Logo } from '../components/PageShell';

const NotFound = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const getDashboardPath = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'admin':
        return '/admin/dashboard';
      case 'staff':
        return '/staff/dashboard';
      case 'customer':
        return '/customer/dashboard';
      default:
        return '/login';
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center px-6 py-12 bg-charcoal">
      <img src="/images/lobby-concierge.jpg" alt="" className="fixed inset-0 w-full h-full object-cover" />
      <div className="fixed inset-0 bg-charcoal/75" />
      <main className="relative z-10 w-full max-w-lg text-center space-y-6">
        <div className="flex justify-center"><Logo /></div>
        <div className="bg-surface rounded shadow-2xl border border-outline p-10 space-y-5">
          <p className="ci-label text-primary tracking-widest">Error 404</p>
          <h1 className="font-script text-script-hero-mobile md:text-script-hero text-on-surface">Page Not Found</h1>
          <Flourish className="text-on-surface-muted" />
          <p className="text-body-md text-on-surface-muted">The page you are looking for does not exist or has been moved.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link to={getDashboardPath()} className="ci-btn">Go to Dashboard</Link>
            <button onClick={() => navigate(-1)} className="ci-btn-ghost py-3">Go Back</button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default NotFound;

