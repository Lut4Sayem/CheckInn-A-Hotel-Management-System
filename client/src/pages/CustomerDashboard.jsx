/**
 * @fileoverview Customer dashboard page
 * @module pages/CustomerDashboard
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Loader from '../components/Loader';
import PageShell, { SectionTitle, StatusChip } from '../components/PageShell';
import { getRoomImage } from '../utils/roomImages';
import formatCurrency from '../utils/formatCurrency';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get('/customer/my-bookings/summary');
        setBookings(res.data?.data?.bookings || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load bookings');
        console.error('Error fetching customer bookings:', err);
      } finally {
        setLoading(false);
      }
    };

    if (user?.role === 'customer') {
      fetchBookings();
    } else {
      setLoading(false);
    }
  }, [user]);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const stats = useMemo(() => {
    const total = bookings.length;
    const pending = bookings.filter((b) => (b.status || '').toLowerCase() === 'pending').length;
    const active = bookings.filter((b) => ['approved', 'checked_in'].includes((b.status || '').toLowerCase())).length;

    // last booking amount (fallback)
    const lastAmount = bookings?.[0]?.totalAmount ?? 0;

    // Soonest stay that is still coming up or in progress
    const upcoming = [...bookings]
      .filter((b) => ['pending', 'approved', 'checked_in'].includes((b.status || '').toLowerCase()))
      .sort((a, b) => new Date(a.checkInDate) - new Date(b.checkInDate))[0];

    return { total, pending, active, lastAmount, upcoming };
  }, [bookings]);

  const statCards = [
    ['Total Bookings', stats.total, 'calendar_month'],
    ['Active Stays', stats.active, 'bed'],
    ['Pending', stats.pending, 'hourglass_top'],
    ['Last Amount', formatCurrency(stats.lastAmount), 'payments'],
  ];

  const tiles = [
    ['/customer/rooms', '/images/double-room.jpg', 'Find a Room', 'Check availability & book'],
    ['/customer/bookings', '/images/lobby-concierge.jpg', 'My Bookings', 'View or cancel stays'],
    ['/customer/payments', '/images/signature-dining.jpg', 'Payments', 'bKash, Nagad & cards'],
    ['/customer/feedback', '/images/spa-lounge.jpg', 'Feedback', 'Rate your experience'],
  ];

  const up = stats.upcoming;
  const firstName = (user?.name || 'guest').split(' ')[0];

  return (
    <PageShell title={`Welcome back, ${firstName}`}>
      {error && <div className="ci-error">{error}</div>}

      {loading ? (
        <Loader />
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {up ? (
            <article className="lg:col-span-7 bg-surface border border-outline rounded shadow-md overflow-hidden grid grid-cols-1 sm:grid-cols-5">
              <img src={getRoomImage({ type: up.room?.type })} alt={`Room ${up.room?.number}`} className="sm:col-span-2 w-full h-56 sm:h-full object-cover" />
              <div className="sm:col-span-3 p-6 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="ci-label text-on-surface-muted">Upcoming Stay</span>
                    <StatusChip status={up.status} />
                  </div>
                  <h2 className="font-headline text-headline-md text-on-surface capitalize">{up.room?.type} Room {up.room?.number}</h2>
                  <p className="text-body-sm text-on-surface-muted mt-1">Booking #{String(up._id).slice(-6).toUpperCase()}</p>
                </div>
                <div className="grid grid-cols-2 gap-4 py-3 border-y border-outline">
                  <div>
                    <p className="ci-label text-on-surface-muted">Check-In</p>
                    <p className="text-body-md font-medium tabular-nums mt-0.5">{formatDate(up.checkInDate)}</p>
                  </div>
                  <div>
                    <p className="ci-label text-on-surface-muted">Check-Out</p>
                    <p className="text-body-md font-medium tabular-nums mt-0.5">{formatDate(up.checkOutDate)}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-headline text-title-sm tabular-nums">Total: {formatCurrency(up.totalAmount)}</span>
                  <Link to="/customer/bookings" className="ci-btn-sm">View Booking</Link>
                </div>
              </div>
            </article>
          ) : (
            <article className="lg:col-span-7 relative rounded shadow-md overflow-hidden min-h-[260px] flex items-end">
              <img src="/images/executive-suite.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 to-charcoal/10" />
              <div className="relative p-6 text-on-charcoal">
                <p className="ci-label text-on-charcoal/80">No upcoming stays</p>
                <h2 className="font-headline text-headline-md mt-1">Plan your next escape</h2>
                <Link to="/customer/rooms" className="ci-btn-sm mt-4">Search Rooms</Link>
              </div>
            </article>
          )}

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            {statCards.map(([label, value, icon]) => (
              <div key={label} className="ci-card p-5 flex flex-col justify-between gap-3">
                <span className="w-11 h-11 rounded bg-surface-subtle flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined">{icon}</span>
                </span>
                <div>
                  <p className="ci-label text-on-surface-muted">{label}</p>
                  <p className="font-headline text-section-title text-on-surface tabular-nums mt-1">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <SectionTitle>Guest Services &amp; Quick Actions</SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {tiles.map(([to, img, title, text]) => (
            <Link key={to} to={to} className="group bg-surface border border-outline rounded shadow-md overflow-hidden hover:border-primary transition-colors">
              <img src={img} alt="" className="w-full h-44 object-cover" />
              <div className="p-4 flex items-center justify-between">
                <div>
                  <h3 className="font-headline text-title-sm uppercase text-on-surface group-hover:text-primary">{title}</h3>
                  <p className="text-body-sm text-on-surface-muted">{text}</p>
                </div>
                <span className="material-symbols-outlined text-primary">arrow_forward</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </PageShell>
  );
};

export default CustomerDashboard;