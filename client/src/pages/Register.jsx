/**
 * @fileoverview Register page component
 * @module pages/Register
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout, { Field } from '../components/AuthLayout';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'customer',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, isAuthenticated, user } = useAuth();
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Validate password length
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    const { confirmPassword, ...registerData } = formData;
    const result = await register(registerData);

    if (result.success) {
      const user = result.data.data.user;
      const dashboardPath = `/${user.role}/dashboard`;
      navigate(dashboardPath, { replace: true });
    } else {
      setError(result.error || 'Registration failed. Please try again.');
    }

    setLoading(false);
  };

  return (
    <AuthLayout hero="Welcome to CheckInn" title="Create Account" subtitle="Join CheckInn for faster reservations and stay rewards.">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="ci-error">{error}</div>}
        <Field label="Full Name" icon="person">
          <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required placeholder="Enter your full name" className="w-full rounded border border-outline-strong bg-surface pl-10 pr-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary" />
        </Field>
        <Field label="Email" icon="mail">
          <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required placeholder="you@example.com" className="w-full rounded border border-outline-strong bg-surface pl-10 pr-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary" />
        </Field>
        <Field label="Role" icon="badge">
          <select id="role" name="role" value={formData.role} onChange={handleChange} className="w-full rounded border border-outline-strong bg-surface pl-10 pr-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary">
            <option value="customer">Customer</option>
            <option value="staff">Staff</option>
          </select>
        </Field>
        <Field label="Password" icon="lock">
          <input type="password" id="password" name="password" value={formData.password} onChange={handleChange} required placeholder="At least 6 characters" className="w-full rounded border border-outline-strong bg-surface pl-10 pr-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary" />
        </Field>
        <Field label="Confirm Password" icon="lock_reset">
          <input type="password" id="confirmPassword" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required placeholder="Confirm your password" className="w-full rounded border border-outline-strong bg-surface pl-10 pr-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary" />
        </Field>
        <button type="submit" className="ci-btn w-full" disabled={loading}>
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
        <p className="text-center text-body-sm text-on-surface-muted pt-1">
          Already have an account? <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default Register;

