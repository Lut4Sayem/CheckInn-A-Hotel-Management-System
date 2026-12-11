/**
 * @fileoverview Admin bookings management page
 * @module pages/AdminBookingsPage
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import api from '../services/api';
import { Link } from 'react-router-dom';
import PageShell, { Pager, StatusChip, FormField, Modal, InfoRow } from '../components/PageShell';
import Loader from '../components/Loader';
import formatCurrency from '../utils/formatCurrency';

const AdminBookingsPage = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    status: '',
    checkInDate: '',
    checkOutDate: '',
    roomId: '',
  });
  const [selectedBooking, setSelectedBooking] = useState(null);

  useEffect(() => {
    if (user && ['admin', 'staff'].includes(user.role)) {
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
      if (filters.checkInDate) params.append('checkInDate', filters.checkInDate);
      if (filters.checkOutDate) params.append('checkOutDate', filters.checkOutDate);
      if (filters.roomId) params.append('roomId', filters.roomId);

      params.append('page', page);
      const response = await api.get(`/bookings?${params.toString()}`);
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
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await api.post(`/bookings/${bookingId}/cancel`);
      showNotification('Booking cancelled successfully', 'success');
      fetchBookings();
      setSelectedBooking(null);
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to cancel booking', 'error');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (!user || !['admin', 'staff'].includes(user.role)) {
    return <PageShell title="Bookings"><div className="ci-error">Admin/Staff access required</div></PageShell>;
  }


  return (
    <PageShell title="Bookings Management" image="/images/double-room.jpg">
      <div className="flex justify-end">
        <Link to="/customer/rooms" className="ci-btn-sm">
          <span className="material-symbols-outlined">person_add</span>
          New Walk-in Booking
        </Link>
      </div>
      <section className="ci-card shadow-md p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
        <FormField label="Status">
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="ci-input">
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="checked_in">Checked In</option>
            <option value="checked_out">Checked Out</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </FormField>
        <FormField label="Check-in From">
          <input type="date" value={filters.checkInDate} onChange={(e) => setFilters({ ...filters, checkInDate: e.target.value })} className="ci-input" />
        </FormField>
        <FormField label="Check-out To">
          <input type="date" value={filters.checkOutDate} onChange={(e) => setFilters({ ...filters, checkOutDate: e.target.value })} className="ci-input" />
        </FormField>
        <button className="ci-btn-ghost py-3" onClick={() => setFilters({ status: '', checkInDate: '', checkOutDate: '', roomId: '' })}>Clear Filters</button>
      </section>

      {error && <div className="ci-error">{error}</div>}

      {loading && bookings.length === 0 ? (
        <Loader />
      ) : (
        <div className="ci-card shadow-md overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>{['Guest', 'Room', 'Check-in', 'Check-out', 'Nights', 'Amount', 'Status', 'Actions'].map((h) => <th key={h} className="ci-th">{h}</th>)}</tr>
            </thead>
            <tbody>
              {bookings.length === 0 ? (
                <tr><td colSpan="8" className="ci-td text-center text-on-surface-muted py-10">No bookings found</td></tr>
              ) : (
                bookings.map((booking) => (
                  <tr key={booking._id || booking.id} className="hover:bg-surface-subtle">
                    <td className="ci-td">
                      <div className="font-medium">{booking.guest?.name || 'N/A'}</div>
                      <div className="text-body-sm text-on-surface-muted">{booking.guest?.email || ''}</div>
                    </td>
                    <td className="ci-td">
                      <div className="font-medium">Room {booking.room?.code || 'N/A'}</div>
                      <div className="text-body-sm text-on-surface-muted capitalize">{booking.room?.type || ''}</div>
                    </td>
                    <td className="ci-td whitespace-nowrap">{formatDate(booking.checkInDate)}</td>
                    <td className="ci-td whitespace-nowrap">{formatDate(booking.checkOutDate)}</td>
                    <td className="ci-td text-center">{booking.totalNights || 0}</td>
                    <td className="ci-td tabular-nums font-medium">{formatCurrency(booking.totalAmount || 0)}</td>
                    <td className="ci-td"><StatusChip status={booking.status} /></td>
                    <td className="ci-td">
                      <div className="flex gap-2">
                        <button className="ci-btn-sm" onClick={() => setSelectedBooking(booking)}>View</button>
                        {booking.status !== 'cancelled' && booking.status !== 'checked_out' && (
                          <button className="ci-btn-ghost" onClick={() => handleCancelBooking(booking._id || booking.id)}>Cancel</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
      <Pager pagination={pagination} onPage={setPage} />

      {selectedBooking && (
        <Modal title="Booking Details" onClose={() => setSelectedBooking(null)}>
          <InfoRow label="Guest">{selectedBooking.guest?.name} ({selectedBooking.guest?.email})</InfoRow>
          <InfoRow label="Room"><span className="capitalize">{selectedBooking.room?.code} ({selectedBooking.room?.type})</span></InfoRow>
          <InfoRow label="Check-in">{formatDate(selectedBooking.checkInDate)}</InfoRow>
          <InfoRow label="Check-out">{formatDate(selectedBooking.checkOutDate)}</InfoRow>
          <InfoRow label="Total Nights">{selectedBooking.totalNights}</InfoRow>
          <InfoRow label="Guests">{selectedBooking.numberOfGuests || 1}</InfoRow>
          <InfoRow label="Total Amount"><span className="font-headline text-primary">{formatCurrency(selectedBooking.totalAmount || 0)}</span></InfoRow>
          <InfoRow label="Status"><StatusChip status={selectedBooking.status} /></InfoRow>
          <InfoRow label="Created">{formatDate(selectedBooking.createdAt)}</InfoRow>
        </Modal>
      )}
    </PageShell>
  );
};

export default AdminBookingsPage;

