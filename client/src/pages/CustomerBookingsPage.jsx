/**
 * @fileoverview Customer bookings page - view booking history
 * @module pages/CustomerBookingsPage
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import api from '../services/api';
import Loader from '../components/Loader';
import formatCurrency from '../utils/formatCurrency';
import PageShell, { StatusChip } from '../components/PageShell';
import { getRoomImage } from '../utils/roomImages';

const CustomerBookingsPage = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    status: '',
  });

  useEffect(() => {
    if (user?.role === 'customer') {
      fetchBookings();
    }
  }, [user, filters]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);

      const response = await api.get(`/bookings/my-bookings?${params.toString()}`);
      setBookings(response.data.data.bookings || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (
      !window.confirm(
        'Are you sure you want to cancel this booking? This action cannot be undone.'
      )
    ) {
      return;
    }

    try {
      await api.post(`/bookings/${bookingId}/cancel`);
      showNotification('Booking cancelled successfully', 'success');
      fetchBookings();
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to cancel booking';
      showNotification(errorMsg, 'error');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const canCancel = (status) => {
    return ['pending', 'approved'].includes(status);
  };

  if (user?.role !== 'customer') {
    return <PageShell title="My Bookings"><div className="ci-error">Customer access required</div></PageShell>;
  }


  const STATUSES = [
    ['', 'All'],
    ['pending', 'Pending'],
    ['approved', 'Approved'],
    ['checked_in', 'Checked In'],
    ['checked_out', 'Checked Out'],
    ['cancelled', 'Cancelled'],
  ];

  return (
    <PageShell title="My Bookings" image="/images/lobby-concierge.jpg">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {STATUSES.map(([value, label]) => (
            <button
              key={label}
              onClick={() => setFilters({ status: value })}
              className={`px-4 py-2 rounded-full font-label text-label-sm uppercase border transition-colors ${filters.status === value ? 'bg-primary border-primary text-on-primary' : 'bg-surface border-outline-strong text-on-surface hover:border-primary hover:text-primary'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <Link to="/customer/rooms" className="ci-btn-sm">Make New Booking</Link>
      </div>

      {error && <div className="ci-error">{error}</div>}

      {loading && bookings.length === 0 ? (
        <Loader />
      ) : bookings.length === 0 ? (
        <div className="ci-card p-10 text-center">
          <p className="text-on-surface-muted mb-4">No bookings found.</p>
          <Link to="/customer/rooms" className="ci-btn-sm">Browse Available Rooms</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <article key={booking._id || booking.id} className="ci-card shadow-md overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
              <img src={getRoomImage(booking.room || {})} alt="" className="md:col-span-3 w-full h-44 md:h-full object-cover" />
              <div className="md:col-span-9 p-5 grid grid-cols-2 lg:grid-cols-5 gap-4 items-center">
                <div className="col-span-2 lg:col-span-1">
                  <p className="ci-label text-on-surface-muted">Booking #{String(booking._id || booking.id).slice(-8)}</p>
                  <h3 className="font-headline text-title-sm uppercase mt-1">Room {booking.room?.code || 'N/A'}</h3>
                  <p className="text-body-sm text-on-surface-muted capitalize">{booking.room?.type || 'N/A'}</p>
                </div>
                <div>
                  <p className="ci-label text-on-surface-muted">Check-in</p>
                  <p className="text-body-md tabular-nums mt-0.5">{formatDate(booking.checkInDate)}</p>
                </div>
                <div>
                  <p className="ci-label text-on-surface-muted">Check-out</p>
                  <p className="text-body-md tabular-nums mt-0.5">{formatDate(booking.checkOutDate)}</p>
                </div>
                <div>
                  <p className="ci-label text-on-surface-muted">{booking.totalNights} {booking.totalNights === 1 ? 'Night' : 'Nights'}</p>
                  <p className="font-headline text-title-sm text-primary tabular-nums mt-0.5">{formatCurrency(booking.totalAmount)}</p>
                </div>
                <div className="flex flex-col items-start lg:items-end gap-2">
                  <StatusChip status={booking.status} />
                  {canCancel(booking.status) && (
                    <button onClick={() => handleCancelBooking(booking._id || booking.id)} className="ci-btn-ghost">
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </PageShell>
  );
};

export default CustomerBookingsPage;

