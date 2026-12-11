/**
 * @fileoverview Login page component
 * @module pages/Login
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout, { Field } from '../components/AuthLayout';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, demoLogin, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  // Redirect if already authenticated
  React.useEffect(() => {
    if (isAuthenticated && user) {
      const dashboardPath = `/${user.role}/dashboard`;
      navigate(dashboardPath, { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleDemo = async (role) => {
    setError('');
    setLoading(true);
    const result = await demoLogin(role);
    if (result.success) {
      navigate(`/${result.data.data.user.role}/dashboard`, { replace: true });
    } else {
      setError(result.error);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(formData.email, formData.password);

    if (result.success) {
      const user = result.data.data.user;
      const dashboardPath = `/${user.role}/dashboard`;
      navigate(dashboardPath, { replace: true });
    } else {
      setError(result.error || 'Login failed. Please try again.');
    }

    setLoading(false);
  };

  return (
    <AuthLayout hero="Welcome back" title="Welcome back" subtitle="Sign in to manage your stays and reservations.">
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <div className="ci-error">{error}</div>}
        <Field label="Email" icon="mail">
          <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required placeholder="you@example.com" className="w-full rounded border border-outline-strong bg-surface pl-10 pr-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary" />
        </Field>
        <Field label="Password" icon="lock">
          <input type="password" id="password" name="password" value={formData.password} onChange={handleChange} required placeholder="Enter your password" className="w-full rounded border border-outline-strong bg-surface pl-10 pr-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary" />
        </Field>
        <div className="flex justify-end text-body-sm">
          <Link to="/forgot-password" className="text-primary hover:underline">Forgot password?</Link>
        </div>
        <button type="submit" className="ci-btn w-full" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
        <p className="text-center text-body-sm text-on-surface-muted pt-2">
          New to CheckInn? <Link to="/register" className="text-primary font-medium hover:underline">Create account</Link>
        </p>
      </form>

      <section aria-labelledby="demo-heading" className="mt-6 pt-6 border-t border-outline">
        <h2 id="demo-heading" className="ci-label text-center text-on-surface-muted">Explore the live demo, no account needed</h2>
        <div className="grid grid-cols-3 gap-2 mt-3">
          {[
            ['customer', 'Guest', 'person'],
            ['staff', 'Staff', 'concierge'],
            ['admin', 'Admin', 'admin_panel_settings'],
          ].map(([role, label, icon]) => (
            <button key={role} type="button" onClick={() => handleDemo(role)} disabled={loading} className="ci-btn-ghost flex-col py-3">
              <span className="material-symbols-outlined text-[24px]">{icon}</span>
              {label}
            </button>
          ))}
        </div>
      </section>
    </AuthLayout>
  );
};

export default Login;

