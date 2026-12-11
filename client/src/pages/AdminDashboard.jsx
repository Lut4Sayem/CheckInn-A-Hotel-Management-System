/**
 * @fileoverview Admin dashboard page
 * @module pages/AdminDashboard
 */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import PageShell, { SectionTitle } from '../components/PageShell';
import formatCurrency from '../utils/formatCurrency';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalRooms: 0,
    activeBookings: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get('/admin/summary');
        setStats(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load admin summary');
        console.error('Error fetching admin summary:', err);
      } finally {
        setLoading(false);
      }
    };

    if (user?.role === 'admin') {
      fetchSummary();
    }
  }, [user]);

  const statCards = [
    ['Total Users', stats?.totalUsers ?? 0, 'group'],
    ['Total Rooms', stats?.totalRooms ?? 0, 'bed'],
    ['Active Bookings', stats?.activeBookings ?? 0, 'event_available'],
    ['Total Revenue', formatCurrency(stats?.totalRevenue ?? 0), 'payments'],
  ];

  const tiles = [
    ['/admin/rooms', '/images/executive-suite.jpg', 'Rooms & Inventory', 'Add, edit and price rooms'],
    ['/admin/bookings', '/images/double-room.jpg', 'Bookings', 'Today & upcoming stays'],
    ['/admin/users', '/images/lobby-concierge.jpg', 'Users & Staff', 'Accounts and roles'],
    ['/admin/payments', '/images/signature-dining.jpg', 'Payments', 'Billing summary'],
    ['/admin/reports', '/images/hero-dusk-resort.jpg', 'Reports', 'Revenue & occupancy'],
    ['/admin/services', '/images/spa-lounge.jpg', 'Services', 'Spa, dining & extras'],
    ['/admin/feedback', '/images/event-gala.jpg', 'Feedback', 'Guest reviews'],
    ['/admin/settings', '/images/pool-evening.jpg', 'Settings', 'Hotel configuration'],
  ];

  return (
    <PageShell title="Admin Dashboard" image="/images/hero-dusk-resort.jpg">
      {error && <div className="ci-error">{error}</div>}

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map(([label, value, icon], i) => (
          <div key={label} className={`rounded shadow-sm p-6 flex items-center justify-between ${i === 0 ? 'bg-primary text-on-primary' : 'ci-card'}`}>
            <div>
              <p className={`ci-label ${i === 0 ? 'text-on-primary/80' : 'text-on-surface-muted'}`}>{label}</p>
              <p className="font-headline text-section-title tabular-nums mt-1">{loading ? '…' : value}</p>
            </div>
            <span className={`w-12 h-12 rounded flex items-center justify-center ${i === 0 ? 'bg-on-primary/15' : 'bg-surface-subtle text-primary'}`}>
              <span className="material-symbols-outlined">{icon}</span>
            </span>
          </div>
        ))}
      </section>

      <section>
        <SectionTitle>Manage Your Hotel</SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {tiles.map(([to, img, title, text]) => (
            <Link key={to} to={to} className="group relative rounded shadow-md overflow-hidden h-52 flex items-end">
              <img src={img} alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/30 to-transparent" />
              <div className="relative p-5 w-full flex items-end justify-between text-on-charcoal">
                <div>
                  <h3 className="font-headline text-title-sm uppercase">{title}</h3>
                  <p className="text-body-sm text-on-charcoal/80">{text}</p>
                </div>
                <span className="w-9 h-9 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined">arrow_forward</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </PageShell>
  );
};

export default AdminDashboard;
