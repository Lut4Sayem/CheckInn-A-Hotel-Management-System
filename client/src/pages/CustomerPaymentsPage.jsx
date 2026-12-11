/**
 * @fileoverview Customer payments page - view payment history
 * @module pages/CustomerPaymentsPage
 */

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Loader from '../components/Loader';
import formatCurrency from '../utils/formatCurrency';
import PageShell, { StatusChip } from '../components/PageShell';

const CustomerPaymentsPage = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const bookingIdParam = searchParams.get('bookingId');
  
  const [payments, setPayments] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(bookingIdParam || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role === 'customer') {
      fetchBookings();
      if (selectedBooking) {
        fetchPayments(selectedBooking);
      }
    }
  }, [user, selectedBooking]);

  const fetchBookings = async () => {
    try {
      const response = await api.get('/bookings/my-bookings?limit=100');
      setBookings(response.data.data.bookings || []);
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
    }
  };

  const fetchPayments = async (bookingId) => {
    try {
      setLoading(true);
      const response = await api.get(`/billing/bookings/${bookingId}/payments`);
      setPayments(response.data.data.payments || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch payments');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatPaymentMethod = (method) => {
    if (!method) return 'N/A';
    // Handle special cases
    if (method === 'sslcommerz-demo') return 'SSLCommerz (Demo)';
    // Capitalize first letter and handle camelCase
    return method
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  };

  if (user?.role !== 'customer') {
    return <PageShell title="Payments"><div className="ci-error">Customer access required</div></PageShell>;
  }

  const selectedBookingData = bookings.find(
    (b) => (b._id || b.id) === selectedBooking
  );

  const totalPaid = payments.filter((p) => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0);

  return (
    <PageShell title="Payments & Invoices" image="/images/signature-dining.jpg">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-4 space-y-4">
          <h2 className="font-headline text-title-sm uppercase">Select Booking</h2>
          {bookings.length === 0 ? (
            <div className="ci-card p-6 text-center text-on-surface-muted">No bookings found</div>
          ) : (
            <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
              {bookings.map((booking) => {
                const id = booking._id || booking.id;
                const active = selectedBooking === id;
                return (
                  <button
                    key={id}
                    onClick={() => setSelectedBooking(id)}
                    className={`w-full text-left ci-card p-4 transition-colors ${active ? 'border-primary ring-1 ring-primary' : 'hover:border-primary'}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-headline text-title-sm">Booking #{String(id).slice(-8)}</span>
                      <StatusChip status={booking.status} />
                    </div>
                    <div className="flex items-center justify-between mt-2 text-body-sm text-on-surface-muted">
                      <span>Room {booking.room?.code || 'N/A'}</span>
                      <span className="tabular-nums text-on-surface">{formatCurrency(booking.totalAmount)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-8 space-y-6">
          {selectedBooking ? (
            <>
              {selectedBookingData && (
                <div className="bg-charcoal text-on-charcoal rounded shadow-md p-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div>
                    <p className="ci-label text-on-charcoal/70">Booking</p>
                    <p className="font-headline text-headline-md mt-1">#{String(selectedBooking).slice(-8)}</p>
                  </div>
                  <div>
                    <p className="ci-label text-on-charcoal/70">Total Cost</p>
                    <p className="font-headline text-headline-md tabular-nums mt-1">{formatCurrency(selectedBookingData.totalAmount)}</p>
                  </div>
                  <div>
                    <p className="ci-label text-on-charcoal/70">Total Paid</p>
                    <p className="font-headline text-headline-md text-crimson tabular-nums mt-1">{formatCurrency(totalPaid)}</p>
                  </div>
                </div>
              )}

              <div>
                <h2 className="font-headline text-title-sm uppercase mb-4">Payment History</h2>
                {loading ? (
                  <Loader />
                ) : error ? (
                  <div className="ci-error">{error}</div>
                ) : payments.length === 0 ? (
                  <div className="ci-card p-8 text-center text-on-surface-muted">No payments found for this booking</div>
                ) : (
                  <div className="ci-card overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr>
                          {['Invoice #', 'Date', 'Method', 'Transaction ID', 'Amount', 'Status'].map((h) => <th key={h} className="ci-th">{h}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {payments.map((payment) => (
                          <tr key={payment._id || payment.id} className="hover:bg-surface-subtle">
                            <td className="ci-td font-medium">{payment.invoiceNumber || 'N/A'}</td>
                            <td className="ci-td text-body-sm">{formatDate(payment.createdAt)}</td>
                            <td className="ci-td">{formatPaymentMethod(payment.paymentMethod)}</td>
                            <td className="ci-td text-body-sm text-on-surface-muted">{payment.transactionId || 'N/A'}</td>
                            <td className="ci-td tabular-nums font-medium">{formatCurrency(payment.amount)}</td>
                            <td className="ci-td"><StatusChip status={payment.status} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="relative rounded overflow-hidden min-h-[320px] flex items-center justify-center text-center">
              <img src="/images/lobby-concierge.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-charcoal/70" />
              <p className="relative font-script text-script-banner-mobile text-on-charcoal px-6">Select a booking to view its payments</p>
            </div>
          )}
        </section>
      </div>
    </PageShell>
  );
};

export default CustomerPaymentsPage;