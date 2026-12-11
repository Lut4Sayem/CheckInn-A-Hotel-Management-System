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
import formatCurrency, { hotelSettings } from '../utils/formatCurrency';
import PageShell, { Pager, StatusChip, Modal, FormField } from '../components/PageShell';
import { getRoomImage } from '../utils/roomImages';

const CustomerBookingsPage = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    status: '',
  });
  const [editing, setEditing] = useState(null); // booking being changed
  const [editForm, setEditForm] = useState({ roomId: '', checkInDate: '', checkOutDate: '', numberOfGuests: 1 });
  const [rooms, setRooms] = useState([]);
  const [editError, setEditError] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    if (user?.role === 'customer') {
      fetchBookings();
    }
  }, [user, filters, page]);

  // New filters start again from page 1
  useEffect(() => setPage(1), [filters]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);

      params.append('page', page);
      const response = await api.get(`/bookings/my-bookings?${params.toString()}`);
      setPagination(response.data.data?.pagination || null);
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

  const openEdit = async (booking) => {
    setEditError('');
    setEditing(booking);
    setEditForm({
      roomId: booking.room?._id || booking.room?.id || '',
      checkInDate: booking.checkInDate.slice(0, 10),
      checkOutDate: booking.checkOutDate.slice(0, 10),
      numberOfGuests: booking.numberOfGuests || 1,
    });
    if (!rooms.length) {
      try {
        const response = await api.get('/rooms');
        setRooms(response.data.data.rooms || []);
      } catch {
        setEditError('Could not load rooms');
      }
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setEditError('');
    setSavingEdit(true);
    try {
      await api.put(`/bookings/${editing._id || editing.id}`, {
        ...editForm,
        numberOfGuests: Number(editForm.numberOfGuests),
      });
      showNotification('Booking updated. It is pending approval again.', 'success');
      setEditing(null);
      fetchBookings();
    } catch (err) {
      setEditError(err.response?.data?.message || 'Failed to update booking');
    } finally {
      setSavingEdit(false);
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
                  <p className="ci-label text-on-surface-muted">Check-in • from {hotelSettings.defaultCheckInTime}</p>
                  <p className="text-body-md tabular-nums mt-0.5">{formatDate(booking.checkInDate)}</p>
                </div>
                <div>
                  <p className="ci-label text-on-surface-muted">Check-out • by {hotelSettings.defaultCheckOutTime}</p>
                  <p className="text-body-md tabular-nums mt-0.5">{formatDate(booking.checkOutDate)}</p>
                </div>
                <div>
                  <p className="ci-label text-on-surface-muted">{booking.totalNights} {booking.totalNights === 1 ? 'Night' : 'Nights'}</p>
                  <p className="font-headline text-title-sm text-primary tabular-nums mt-0.5">{formatCurrency(booking.totalAmount)}</p>
                  <p className="text-body-sm text-on-surface-muted">{booking.numberOfGuests || 1} {(booking.numberOfGuests || 1) === 1 ? 'guest' : 'guests'}</p>
                </div>
                <div className="flex flex-col items-start lg:items-end gap-2">
                  <StatusChip status={booking.status} />
                  {canCancel(booking.status) && (
                    <>
                      <button onClick={() => openEdit(booking)} className="ci-btn-ghost">
                        Change Booking
                      </button>
                      <button onClick={() => handleCancelBooking(booking._id || booking.id)} className="ci-btn-ghost">
                        Cancel Booking
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      <Pager pagination={pagination} onPage={setPage} />

      {editing && (() => {
        const room = rooms.find((r) => (r._id || r.id) === editForm.roomId) || editing.room || {};
        return (
          <Modal title="Change Booking" onClose={() => setEditing(null)}>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              {editError && <div className="ci-error">{editError}</div>}
              <FormField label="Room">
                <select className="ci-input" value={editForm.roomId} onChange={(e) => setEditForm({ ...editForm, roomId: e.target.value, numberOfGuests: 1 })}>
                  {(rooms.length ? rooms : [editing.room]).filter(Boolean).filter((r) => r.status !== 'maintenance').map((r) => (
                    <option key={r._id || r.id} value={r._id || r.id}>
                      Room {r.code} • {r.type}{r.pricePerNight ? ` • ${formatCurrency(r.pricePerNight)}/night` : ''}
                    </option>
                  ))}
                </select>
              </FormField>
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Check-in">
                  <input type="date" className="ci-input" required min={new Date().toISOString().split('T')[0]} value={editForm.checkInDate}
                    onChange={(e) => setEditForm({ ...editForm, checkInDate: e.target.value })} />
                </FormField>
                <FormField label="Check-out">
                  <input type="date" className="ci-input" required min={editForm.checkInDate} value={editForm.checkOutDate}
                    onChange={(e) => setEditForm({ ...editForm, checkOutDate: e.target.value })} />
                </FormField>
              </div>
              <FormField label="Guests">
                <select className="ci-input" value={editForm.numberOfGuests} onChange={(e) => setEditForm({ ...editForm, numberOfGuests: e.target.value })}>
                  {Array.from({ length: room.maxGuests || 1 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>{i + 1} {i ? 'Guests' : 'Guest'}</option>
                  ))}
                </select>
              </FormField>
              <p className="text-body-sm text-on-surface-muted">Changes go back to the front desk for approval.</p>
              <div className="flex gap-3">
                <button type="submit" className="ci-btn flex-1" disabled={savingEdit}>{savingEdit ? 'Saving...' : 'Save Changes'}</button>
                <button type="button" className="ci-btn-ghost" onClick={() => setEditing(null)}>Close</button>
              </div>
            </form>
          </Modal>
        );
      })()}
    </PageShell>
  );
};

export default CustomerBookingsPage;

