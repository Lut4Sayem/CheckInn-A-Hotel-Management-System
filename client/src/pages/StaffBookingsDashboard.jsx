/**
 * @fileoverview Staff bookings dashboard - view and manage all bookings
 * @module pages/StaffBookingsDashboard
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Link } from 'react-router-dom';
import Loader from '../components/Loader';
import formatCurrency from '../utils/formatCurrency';
import PageShell, { Pager, StatusChip, FormField, EmptyState } from '../components/PageShell';

const StaffBookingsDashboard = () => {
  const { user } = useAuth();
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
    guestId: '',
  });

  useEffect(() => {
    if (user && ['staff', 'admin'].includes(user.role)) {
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
      if (filters.guestId) params.append('guestId', filters.guestId);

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

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleApprove = async (bookingId) => {
    try {
      await api.post(`/bookings/${bookingId}/approve`);
      fetchBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve booking');
    }
  };

  const handleCancel = async (bookingId) => {
    if (
      !window.confirm(
        'Are you sure you want to cancel this booking? This action cannot be undone.'
      )
    ) {
      return;
    }

    try {
      await api.post(`/bookings/${bookingId}/cancel`);
      fetchBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel booking');
    }
  };

  const handleClearFilters = () => {
    setFilters({
      status: '',
      checkInDate: '',
      checkOutDate: '',
      roomId: '',
      guestId: '',
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (!user || !['staff', 'admin'].includes(user.role)) {
    return <PageShell title="Bookings"><div className="ci-error">Staff/Admin access required</div></PageShell>;
  }


  return (
    <PageShell title="Bookings Management" image="/images/double-room.jpg">
      <div className="flex justify-end">
        <Link to="/customer/rooms" className="ci-btn-sm">
          <span className="material-symbols-outlined">person_add</span>
          New Walk-in Booking
        </Link>
      </div>
      <section className="ci-card shadow-md p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
        <FormField label="Status">
          <select name="status" value={filters.status} onChange={handleFilterChange} className="ci-input">
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="checked_in">Checked In</option>
            <option value="checked_out">Checked Out</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </FormField>
        <FormField label="Check-in (from)">
          <input type="date" name="checkInDate" value={filters.checkInDate} onChange={handleFilterChange} className="ci-input" />
        </FormField>
        <FormField label="Check-out (to)">
          <input type="date" name="checkOutDate" value={filters.checkOutDate} onChange={handleFilterChange} className="ci-input" />
        </FormField>
        <FormField label="Room ID">
          <input type="text" name="roomId" value={filters.roomId} onChange={handleFilterChange} placeholder="Room ID" className="ci-input" />
        </FormField>
        <FormField label="Guest ID">
          <input type="text" name="guestId" value={filters.guestId} onChange={handleFilterChange} placeholder="Guest ID" className="ci-input" />
        </FormField>
        <button className="ci-btn-ghost py-3" onClick={handleClearFilters}>Clear Filters</button>
      </section>

      {error && <div className="ci-error">{error}</div>}

      {loading && bookings.length === 0 ? (
        <Loader />
      ) : bookings.length === 0 ? (
        <EmptyState>No bookings found matching your criteria.</EmptyState>
      ) : (
        <div className="ci-card shadow-md overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                {['Booking ID', 'Guest', 'Room', 'Check-in', 'Check-out', 'Nights', 'Guests', 'Amount', 'Status', 'Actions'].map((h) => <th key={h} className="ci-th">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => {
                const id = booking._id || booking.id;
                return (
                  <tr key={id} className="hover:bg-surface-subtle">
                    <td className="ci-td font-medium">{id.toString().slice(-8)}</td>
                    <td className="ci-td">
                      <div>{booking.guest?.name || 'N/A'}</div>
                      <div className="text-body-sm text-on-surface-muted">{booking.guest?.email || ''}</div>
                    </td>
                    <td className="ci-td">
                      <div className="font-medium">{booking.room?.code || 'N/A'}</div>
                      <div className="text-body-sm text-on-surface-muted capitalize">{booking.room?.type || 'N/A'}</div>
                    </td>
                    <td className="ci-td whitespace-nowrap">{formatDate(booking.checkInDate)}</td>
                    <td className="ci-td whitespace-nowrap">{formatDate(booking.checkOutDate)}</td>
                    <td className="ci-td text-center">{booking.totalNights}</td>
                    <td className="ci-td text-center">{booking.numberOfGuests || 1}</td>
                    <td className="ci-td tabular-nums font-medium">{formatCurrency(booking.totalAmount)}</td>
                    <td className="ci-td"><StatusChip status={booking.status} /></td>
                    <td className="ci-td">
                      <div className="flex gap-2">
                        {booking.status === 'pending' && (
                          <button className="ci-btn-sm" onClick={() => handleApprove(id)}>Approve</button>
                        )}
                        {booking.status !== 'checked_out' && booking.status !== 'cancelled' && (
                          <button className="ci-btn-ghost" onClick={() => handleCancel(id)}>Cancel</button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Pager pagination={pagination} onPage={setPage} />
    </PageShell>
  );
};

export default StaffBookingsDashboard;

