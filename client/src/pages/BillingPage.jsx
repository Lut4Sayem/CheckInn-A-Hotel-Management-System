/**
 * @fileoverview Billing page for invoice generation and payment recording
 * @module pages/BillingPage
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Loader from '../components/Loader';
import formatCurrency from '../utils/formatCurrency';
import bkashIcon from '../assets/payments/bkash.svg';
import rocketIcon from '../assets/payments/rocket.svg';
import nagadIcon from '../assets/payments/nagad.svg';
import bankIcon from '../assets/payments/bank.svg';
import PageShell, { StatusChip, FormField } from '../components/PageShell';

const BillingPage = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentData, setPaymentData] = useState({
    amount: '',
    paymentMethod: 'cash',
    transactionId: '',
  });
  const [processingPayment, setProcessingPayment] = useState(null); // Track which payment method is being processed

  useEffect(() => {
    if (user && ['staff', 'admin'].includes(user.role)) {
      fetchBookings();
    }
  }, [user]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/bookings?limit=100'); // shortcut: newest 100 only, add search if the hotel grows
      setBookings(response.data.data.bookings || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const filteredBookings = bookings.filter((booking) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      booking.guest?.name?.toLowerCase().includes(searchLower) ||
      booking.guest?.email?.toLowerCase().includes(searchLower) ||
      booking.room?.code?.toLowerCase().includes(searchLower) ||
      (booking._id || booking.id).toString().includes(searchLower)
    );
  });

  const handleViewInvoice = async (bookingId) => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get(`/billing/bookings/${bookingId}/invoice`);
      setInvoice(response.data.data.invoice);
      setSelectedBooking(bookingId);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate invoice');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentInputChange = (e) => {
    const { name, value } = e.target;
    setPaymentData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedBooking) {
      setError('Please select a booking first');
      return;
    }

    try {
      setLoading(true);
      const paymentPayload = {
        amount: Number(paymentData.amount),
        paymentMethod: paymentData.paymentMethod,
      };

      if (paymentData.transactionId) {
        paymentPayload.transactionId = paymentData.transactionId;
      }

      await api.post(`/billing/bookings/${selectedBooking}/payment`, paymentPayload);
      
      // Refresh invoice
      await handleViewInvoice(selectedBooking);
      
      setShowPaymentForm(false);
      setPaymentData({
        amount: '',
        paymentMethod: 'cash',
        transactionId: '',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record payment');
    } finally {
      setLoading(false);
    }
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  const handleLocalPayment = async (method) => {
    if (!selectedBooking) {
      setError('Please select a booking first');
      return;
    }

    try {
      setProcessingPayment(method);
      setError('');
      
      const response = await api.post(`/billing/pay/${selectedBooking}`, { method });
      
      // Show success message
      alert(`Payment completed successfully with ${method} (demo)`);
      
      // Refresh invoice
      await handleViewInvoice(selectedBooking);
      
      setProcessingPayment(null);
    } catch (err) {
      setError(err.response?.data?.message || `Failed to process ${method} payment`);
      setProcessingPayment(null);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (!user || !['staff', 'admin'].includes(user.role)) {
    return <PageShell title="Billing"><div className="ci-error">Staff/Admin access required</div></PageShell>;
  }

  const LOCAL_METHODS = [
    ['bkash', bkashIcon, 'bKash'],
    ['rocket', rocketIcon, 'Rocket'],
    ['nagad', nagadIcon, 'Nagad'],
    ['bank', bankIcon, 'Bank'],
  ];

  return (
    <PageShell title="Billing & Invoices" image="/images/signature-dining.jpg">
      {error && <div className="ci-error print:hidden">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-4 space-y-4 print:hidden">
          <h2 className="font-headline text-title-sm uppercase">Bookings</h2>
          <div className="relative">
            <span className="material-symbols-outlined text-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">search</span>
            <input type="text" placeholder="Guest, email, room or booking ID" value={searchTerm} onChange={handleSearch} className="ci-input pl-10" />
          </div>
          {loading && bookings.length === 0 ? (
            <Loader />
          ) : filteredBookings.length === 0 ? (
            <p className="text-body-sm text-on-surface-muted text-center py-6">No bookings found</p>
          ) : (
            <div className="space-y-3 max-h-[720px] overflow-y-auto pr-1">
              {filteredBookings.map((booking) => {
                const id = booking._id || booking.id;
                const active = selectedBooking === id;
                return (
                  <button key={id} onClick={() => handleViewInvoice(id)} className={`w-full text-left ci-card p-4 transition-colors ${active ? 'border-primary ring-1 ring-primary' : 'hover:border-primary'}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-headline text-title-sm">{booking.guest?.name || 'N/A'}</span>
                      <StatusChip status={booking.status} />
                    </div>
                    <p className="text-body-sm text-on-surface-muted mt-1">
                      Room {booking.room?.code || 'N/A'} • {formatDate(booking.checkInDate)} - {formatDate(booking.checkOutDate)}
                    </p>
                    <p className="text-body-sm font-medium tabular-nums mt-1">Total: {formatCurrency(booking.totalAmount)}</p>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-8 space-y-6 print:col-span-12">
          {!invoice ? (
            <div className="relative rounded overflow-hidden min-h-[360px] flex items-center justify-center text-center print:hidden">
              <img src="/images/lobby-concierge.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-charcoal/70" />
              <p className="relative font-script text-script-banner-mobile text-on-charcoal px-6">Select a booking to open its invoice</p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-3 print:hidden">
                <button className="ci-btn-sm" onClick={() => setShowPaymentForm(!showPaymentForm)}>
                  <span className="material-symbols-outlined">{showPaymentForm ? 'close' : 'add_card'}</span>
                  {showPaymentForm ? 'Cancel Payment' : 'Record Payment'}
                </button>
                <button className="ci-btn-ghost" onClick={handlePrintInvoice}>
                  <span className="material-symbols-outlined">print</span>
                  Print Invoice
                </button>
              </div>

              {showPaymentForm && (
                <form onSubmit={handleRecordPayment} className="ci-card shadow-md p-5 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end print:hidden">
                  <FormField label="Amount *">
                    <input type="number" name="amount" value={paymentData.amount} onChange={handlePaymentInputChange} required min="0" step="0.01" placeholder="0.00" className="ci-input" />
                  </FormField>
                  <FormField label="Payment Method *">
                    <select name="paymentMethod" value={paymentData.paymentMethod} onChange={handlePaymentInputChange} required className="ci-input">
                      <option value="cash">Cash</option>
                      <option value="card">Card</option>
                      <option value="bkash">bKash</option>
                      <option value="rocket">Rocket</option>
                      <option value="nagad">Nagad</option>
                      <option value="bank">Bank</option>
                      <option value="online">Online</option>
                      <option value="sslcommerz">SSL Commerz</option>
                    </select>
                  </FormField>
                  {(paymentData.paymentMethod === 'online' || paymentData.paymentMethod === 'sslcommerz') ? (
                    <FormField label="Transaction ID (optional)">
                      <input type="text" name="transactionId" value={paymentData.transactionId} onChange={handlePaymentInputChange} placeholder="Transaction ID" className="ci-input" />
                    </FormField>
                  ) : <div className="hidden sm:block" />}
                  <button type="submit" className="ci-btn py-2.5" disabled={loading}>{loading ? 'Processing...' : 'Record Payment'}</button>
                </form>
              )}

              <article className="ci-card shadow-lg overflow-hidden print:shadow-none print:border-0">
                <header className="bg-charcoal text-on-charcoal p-6 flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-0.5">
                      <span className="w-9 h-9 rounded-full bg-primary flex items-center justify-center font-headline text-headline-md">C</span>
                      <span className="font-headline text-headline-md tracking-wide">heckInn</span>
                    </div>
                    <p className="text-body-sm text-on-charcoal/70 mt-2">Road 71, Gulshan-2, Dhaka 1212</p>
                    <p className="text-body-sm text-on-charcoal/70">+880 2-8834510 • concierge@checkinn.com.bd</p>
                  </div>
                  <div className="text-right">
                    <p className="ci-label text-crimson">Invoice</p>
                    <p className="font-headline text-headline-md">{invoice.invoiceNumber}</p>
                    <p className="text-body-sm text-on-charcoal/70">Date: {formatDate(invoice.issueDate)}</p>
                  </div>
                </header>

                <div className="p-6 space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <p className="ci-label text-on-surface-muted mb-1">Bill To</p>
                      <p className="font-headline text-title-sm">{invoice.guest.name}</p>
                      <p className="text-body-sm text-on-surface-muted">{invoice.guest.email}</p>
                    </div>
                    <div>
                      <p className="ci-label text-on-surface-muted mb-1">Booking Details</p>
                      <p className="text-body-sm">Room {invoice.room.code} (<span className="capitalize">{invoice.room.type}</span>)</p>
                      <p className="text-body-sm">{formatDate(invoice.stayDetails.checkInDate)} - {formatDate(invoice.stayDetails.checkOutDate)}</p>
                      <p className="text-body-sm">{invoice.stayDetails.totalNights} nights</p>
                    </div>
                  </div>

                  <table className="w-full">
                    <thead>
                      <tr>
                        <th className="ci-th">Description</th>
                        <th className="ci-th text-right">Quantity</th>
                        <th className="ci-th text-right">Unit Price</th>
                        <th className="ci-th text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoice.lineItems.map((item, index) => (
                        <tr key={index}>
                          <td className="ci-td">{item.description}</td>
                          <td className="ci-td text-right tabular-nums">{item.quantity}</td>
                          <td className="ci-td text-right tabular-nums">{formatCurrency(item.unitPrice)}</td>
                          <td className="ci-td text-right tabular-nums">{formatCurrency(item.total)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      {invoice.totals.tax > 0 && (
                        <>
                          <tr>
                            <td colSpan="3" className="px-4 pt-3 text-right text-body-sm text-on-surface-muted">Subtotal</td>
                            <td className="px-4 pt-3 text-right tabular-nums">{formatCurrency(invoice.totals.subtotal)}</td>
                          </tr>
                          <tr>
                            <td colSpan="3" className="px-4 pt-1 text-right text-body-sm text-on-surface-muted">Tax ({invoice.totals.taxRate}%)</td>
                            <td className="px-4 pt-1 text-right tabular-nums">{formatCurrency(invoice.totals.tax)}</td>
                          </tr>
                        </>
                      )}
                      <tr>
                        <td colSpan="3" className="px-4 pt-4 text-right font-headline text-title-sm uppercase">Total</td>
                        <td className="px-4 pt-4 text-right font-headline text-headline-md text-primary tabular-nums">{formatCurrency(invoice.totals.total)}</td>
                      </tr>
                    </tfoot>
                  </table>

                  <div className="bg-surface-subtle border border-outline rounded p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <p className="ci-label text-on-surface-muted">Total Paid</p>
                      <p className="font-headline text-title-sm tabular-nums mt-1">{formatCurrency(invoice.paymentSummary.totalPaid)}</p>
                    </div>
                    <div>
                      <p className="ci-label text-on-surface-muted">Balance Due</p>
                      <p className={`font-headline text-title-sm tabular-nums mt-1 ${invoice.paymentSummary.balanceDue > 0 ? 'text-primary' : 'text-status-checked-in-text'}`}>
                        {formatCurrency(invoice.paymentSummary.balanceDue)}
                      </p>
                    </div>
                    <div>
                      <p className="ci-label text-on-surface-muted">Status</p>
                      <p className="mt-1"><StatusChip status={invoice.paymentSummary.isFullyPaid ? 'paid' : 'pending'} /></p>
                    </div>
                  </div>

                  {invoice.paymentSummary.balanceDue > 0 && (
                    <div className="print:hidden">
                      <h3 className="font-headline text-title-sm uppercase mb-3">Pay with Local Payment Methods</h3>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {LOCAL_METHODS.map(([method, icon, label]) => (
                          <button
                            key={method}
                            onClick={() => handleLocalPayment(method)}
                            disabled={loading || processingPayment !== null}
                            className="ci-card p-4 flex flex-col items-center gap-2 hover:border-primary transition-colors disabled:opacity-60"
                          >
                            <img src={icon} alt={label} className="h-10 object-contain" />
                            <span className="font-label text-label-sm uppercase">{processingPayment === method ? 'Processing...' : `Pay with ${label}`}</span>
                          </button>
                        ))}
                      </div>
                      <p className="text-body-sm text-on-surface-muted mt-3">These are demo payments. No real transactions will be processed.</p>
                    </div>
                  )}
                </div>
              </article>
            </>
          )}
        </section>
      </div>
    </PageShell>
  );
};

export default BillingPage;