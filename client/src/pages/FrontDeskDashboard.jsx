/**
 * @fileoverview Front desk dashboard for check-in/check-out operations
 * @module pages/FrontDeskDashboard
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Link } from 'react-router-dom';
import Loader from '../components/Loader';
import formatCurrency from '../utils/formatCurrency';
import StayCard from '../components/StayCard';
import PageShell from '../components/PageShell';

const FrontDeskDashboard = () => {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [actionLoading, setActionLoading] = useState({});

  useEffect(() => {
    if (user && ['staff', 'admin'].includes(user.role)) {
      fetchOverview();
      // Refresh every 30 seconds
      const interval = setInterval(fetchOverview, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const response = await api.get('/bookings/front-desk/overview');
      setOverview(response.data.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch front desk overview');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async (bookingId) => {
    try {
      setActionLoading((prev) => ({ ...prev, [bookingId]: true }));
      await api.post(`/bookings/${bookingId}/check-in`);
      await fetchOverview();
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to check in guest');
    } finally {
      setActionLoading((prev) => ({ ...prev, [bookingId]: false }));
    }
  };

  const handleCheckOut = async (bookingId) => {
    if (
      !window.confirm(
        'Are you sure you want to check out this guest? This action cannot be undone.'
      )
    ) {
      return;
    }

    try {
      setActionLoading((prev) => ({ ...prev, [bookingId]: true }));
      await api.post(`/bookings/${bookingId}/check-out`);
      await fetchOverview();
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to check out guest');
    } finally {
      setActionLoading((prev) => ({ ...prev, [bookingId]: false }));
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!user || !['staff', 'admin'].includes(user.role)) {
    return <PageShell title="Front Desk"><div className="ci-error">Staff/Admin access required</div></PageShell>;
  }


  const columns = overview
    ? [
        { key: 'arrivals', title: "Today's Arrivals", icon: 'flight_land', empty: 'No arrivals scheduled for today', data: overview.arrivals, dateLabel: 'Check-in', date: 'checkInDate', action: 'Check In', onAction: handleCheckIn },
        { key: 'inHouse', title: 'In-House Guests', icon: 'hotel', empty: 'No guests currently checked in', data: overview.inHouse, dateLabel: 'Check-out', date: 'checkOutDate', action: 'Check Out', onAction: handleCheckOut },
        { key: 'departures', title: "Today's Departures", icon: 'flight_takeoff', empty: 'No departures scheduled for today', data: overview.departures, dateLabel: 'Check-out', date: 'checkOutDate', action: 'Check Out', onAction: handleCheckOut, showAmount: true },
      ]
    : [];

  return (
    <PageShell title="Front Desk" image="/images/lobby-concierge.jpg">
      <div className="flex items-center justify-between">
        <p className="text-body-md text-on-surface-muted">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
        <div className="flex gap-3">
          <Link to="/customer/rooms" className="ci-btn-sm">
            <span className="material-symbols-outlined">person_add</span>
            Walk-in
          </Link>
          <button className="ci-btn-ghost" onClick={fetchOverview} disabled={loading}>
            <span className="material-symbols-outlined">refresh</span>
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {error && <div className="ci-error">{error}</div>}
      {loading && !overview && <Loader />}

      {overview && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {columns.map((col) => (
            <section key={col.key} className="bg-surface-subtle border border-outline rounded overflow-hidden">
              <header className="bg-charcoal text-on-charcoal px-5 py-4 flex items-center justify-between">
                <h2 className="font-headline text-title-sm uppercase flex items-center gap-2">
                  <span className="material-symbols-outlined text-crimson">{col.icon}</span>
                  {col.title}
                </h2>
                <span className="min-w-[28px] h-7 px-2 rounded-full bg-primary flex items-center justify-center font-label text-label-sm">{col.data.count}</span>
              </header>
              <div className="p-4 space-y-3">
                {col.data.bookings.length === 0 ? (
                  <p className="text-body-sm text-on-surface-muted text-center py-8">{col.empty}</p>
                ) : (
                  col.data.bookings.map((booking) => {
                    const id = booking._id || booking.id;
                    return (
                      <div key={id} onClick={() => setSelectedBooking(booking)} className="ci-card p-4 cursor-pointer hover:border-primary transition-colors space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-headline text-title-sm">{booking.guest?.name || 'N/A'}</p>
                            <p className="text-body-sm text-on-surface-muted">Room {booking.room?.code || 'N/A'}</p>
                          </div>
                          <span className="ci-chip bg-surface-subtle text-on-surface-muted">{booking.totalNights} nights</span>
                        </div>
                        <div className="flex items-center justify-between text-body-sm">
                          <span className="text-on-surface-muted">{col.dateLabel}: <span className="text-on-surface tabular-nums">{formatDate(booking[col.date])}</span></span>
                          {col.showAmount && <span className="font-medium tabular-nums">{formatCurrency(booking.totalAmount)}</span>}
                        </div>
                        <button
                          className="ci-btn-sm w-full"
                          onClick={(e) => {
                            e.stopPropagation();
                            col.onAction(id);
                          }}
                          disabled={actionLoading[id]}
                        >
                          {actionLoading[id] ? 'Processing...' : col.action}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          ))}
        </div>
      )}

      {selectedBooking && <StayCard booking={selectedBooking} onClose={() => setSelectedBooking(null)} />}
    </PageShell>
  );
};

export default FrontDeskDashboard;

