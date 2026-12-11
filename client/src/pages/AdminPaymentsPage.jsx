/**
 * @fileoverview Admin payments page for viewing payment transactions
 * @module pages/AdminPaymentsPage
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import PageShell, { Pager, StatusChip, FormField, EmptyState } from '../components/PageShell';
import Loader from '../components/Loader';
import formatCurrency from '../utils/formatCurrency';

const AdminPaymentsPage = () => {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState({
    totalAmount: 0,
    totalCount: 0,
    paidCount: 0,
    pendingCount: 0,
    failedCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    bookingId: '',
    status: '',
    paymentMethod: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchPayments();
    }
  }, [user, filters, page]);

  // New filters start again from page 1
  useEffect(() => setPage(1), [filters]);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.bookingId) params.append('bookingId', filters.bookingId);
      if (filters.status) params.append('status', filters.status);
      if (filters.paymentMethod) params.append('paymentMethod', filters.paymentMethod);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      params.append('page', page);
      const response = await api.get(`/admin/payments?${params.toString()}`);
      setPagination(response.data.data?.pagination || null);
      setPayments(response.data.data.payments || []);
      setSummary(response.data.data.summary || summary);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch payments');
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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (user?.role !== 'admin') {
    return <PageShell title="Payments"><div className="ci-error">Admin access required</div></PageShell>;
  }


  const summaryCards = [
    ['Total Amount', formatCurrency(summary.totalAmount), 'bg-primary text-on-primary'],
    ['Transactions', summary.totalCount, 'ci-card'],
    ['Paid', summary.paidCount, 'bg-status-checked-in-bg text-status-checked-in-text'],
    ['Pending', summary.pendingCount, 'bg-status-pending-bg text-status-pending-text'],
    ['Failed', summary.failedCount, 'bg-status-cancelled-bg text-status-cancelled-text'],
  ];

  return (
    <PageShell title="Payment Transactions" image="/images/signature-dining.jpg">
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {summaryCards.map(([label, value, cls]) => (
          <div key={label} className={`rounded shadow-sm p-5 ${cls}`}>
            <p className="ci-label text-current opacity-80">{label}</p>
            <p className="font-headline text-headline-md tabular-nums mt-1">{value}</p>
          </div>
        ))}
      </section>

      <section className="ci-card shadow-md p-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-4 items-end">
        <FormField label="Booking ID">
          <input type="text" name="bookingId" value={filters.bookingId} onChange={handleFilterChange} placeholder="Booking ID" className="ci-input" />
        </FormField>
        <FormField label="Status">
          <select name="status" value={filters.status} onChange={handleFilterChange} className="ci-input">
            <option value="">All Statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </FormField>
        <FormField label="Method">
          <select name="paymentMethod" value={filters.paymentMethod} onChange={handleFilterChange} className="ci-input">
            <option value="">All Methods</option>
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="online">Online</option>
            <option value="sslcommerz">SSL Commerz</option>
          </select>
        </FormField>
        <FormField label="Start Date">
          <input type="date" name="startDate" value={filters.startDate} onChange={handleFilterChange} className="ci-input" />
        </FormField>
        <FormField label="End Date">
          <input type="date" name="endDate" value={filters.endDate} onChange={handleFilterChange} className="ci-input" />
        </FormField>
        <button className="ci-btn-ghost py-3" onClick={() => setFilters({ bookingId: '', status: '', paymentMethod: '', startDate: '', endDate: '' })}>Clear Filters</button>
      </section>

      {error && <div className="ci-error">{error}</div>}

      {loading && payments.length === 0 ? (
        <Loader />
      ) : (
        <div className="ci-card shadow-md overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>{['Invoice #', 'Booking ID', 'Customer', 'Amount', 'Method', 'Status', 'Transaction ID', 'Date'].map((h) => <th key={h} className="ci-th">{h}</th>)}</tr>
            </thead>
            <tbody>
              {payments.length === 0 ? (
                <tr><td colSpan="8" className="ci-td text-center text-on-surface-muted py-10">No payments found</td></tr>
              ) : (
                payments.map((payment) => (
                  <tr key={payment._id || payment.id} className="hover:bg-surface-subtle">
                    <td className="ci-td font-medium whitespace-nowrap">{payment.invoiceNumber || 'N/A'}</td>
                    <td className="ci-td text-body-sm">{payment.booking?._id ? String(payment.booking._id).slice(-8) : 'N/A'}</td>
                    <td className="ci-td">
                      <div>{payment.booking?.guest?.name || 'N/A'}</div>
                      {payment.booking?.guest?.email && <div className="text-body-sm text-on-surface-muted">{payment.booking.guest.email}</div>}
                    </td>
                    <td className="ci-td tabular-nums font-medium">{formatCurrency(payment.amount)}</td>
                    <td className="ci-td"><span className="ci-chip bg-surface-subtle text-on-surface">{payment.paymentMethod}</span></td>
                    <td className="ci-td"><StatusChip status={payment.status} /></td>
                    <td className="ci-td text-body-sm text-on-surface-muted">{payment.transactionId || 'N/A'}</td>
                    <td className="ci-td text-body-sm whitespace-nowrap">{formatDate(payment.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
      <Pager pagination={pagination} onPage={setPage} />
    </PageShell>
  );
};

export default AdminPaymentsPage;

