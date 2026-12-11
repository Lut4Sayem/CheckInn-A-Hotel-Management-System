/**
 * @fileoverview Admin feedback management page
 * @module pages/AdminFeedbackManagement
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import api from '../services/api';
import PageShell, { Pager, StatusChip, FormField, EmptyState } from '../components/PageShell';
import Loader from '../components/Loader';

const AdminFeedbackManagement = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    rating: '',
    hasResponse: '',
    startDate: '',
    endDate: '',
  });
  const [respondingTo, setRespondingTo] = useState(null);
  const [responseText, setResponseText] = useState('');

  useEffect(() => {
    if (user && ['staff', 'admin'].includes(user.role)) {
      fetchFeedbacks();
    }
  }, [user, filters, page]);

  // New filters start again from page 1
  useEffect(() => setPage(1), [filters]);

  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.rating) params.append('rating', filters.rating);
      if (filters.hasResponse) params.append('hasResponse', filters.hasResponse);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      params.append('page', page);
      const response = await api.get(`/feedback?${params.toString()}`);
      setPagination(response.data.data?.pagination || null);
      setFeedbacks(response.data.data.feedbacks || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch feedback');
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

  const handleRespond = async (feedbackId) => {
    if (!responseText.trim()) {
      setError('Response cannot be empty');
      return;
    }

    try {
      await api.post(`/feedback/${feedbackId}/respond`, {
        response: responseText.trim(),
      });
      
      showNotification('Response added successfully!', 'success');
      setRespondingTo(null);
      setResponseText('');
      fetchFeedbacks();
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to add response';
      setError(errorMsg);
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

  const renderStars = (rating) => {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  };

  if (!user || !['staff', 'admin'].includes(user.role)) {
    return <PageShell title="Feedback"><div className="ci-error">Staff/Admin access required</div></PageShell>;
  }


  return (
    <PageShell title="Feedback Management" image="/images/spa-lounge.jpg">
      <section className="ci-card shadow-md p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
        <FormField label="Rating">
          <select name="rating" value={filters.rating} onChange={handleFilterChange} className="ci-input">
            <option value="">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
        </FormField>
        <FormField label="Response Status">
          <select name="hasResponse" value={filters.hasResponse} onChange={handleFilterChange} className="ci-input">
            <option value="">All</option>
            <option value="true">With Response</option>
            <option value="false">Without Response</option>
          </select>
        </FormField>
        <FormField label="Start Date">
          <input type="date" name="startDate" value={filters.startDate} onChange={handleFilterChange} className="ci-input" />
        </FormField>
        <FormField label="End Date">
          <input type="date" name="endDate" value={filters.endDate} onChange={handleFilterChange} className="ci-input" />
        </FormField>
        <button className="ci-btn-ghost py-3" onClick={() => setFilters({ rating: '', hasResponse: '', startDate: '', endDate: '' })}>Clear Filters</button>
      </section>

      {error && <div className="ci-error">{error}</div>}

      {loading && feedbacks.length === 0 ? (
        <Loader />
      ) : feedbacks.length === 0 ? (
        <EmptyState>No feedback found matching your criteria.</EmptyState>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {feedbacks.map((feedback) => {
            const id = feedback._id || feedback.id;
            return (
              <article key={id} className="ci-card shadow-md p-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-full bg-charcoal text-on-charcoal flex items-center justify-center font-headline text-title-sm shrink-0">
                      {(feedback.customer?.name || '?').charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <p className="font-headline text-title-sm">{feedback.customer?.name || 'N/A'}</p>
                      <p className="text-body-sm text-on-surface-muted">{feedback.customer?.email || ''}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-crimson text-headline-md tracking-wider">{renderStars(feedback.rating)}</p>
                    <p className="text-body-sm text-on-surface-muted">{formatDate(feedback.createdAt)}</p>
                  </div>
                </div>
                {feedback.booking && (
                  <p className="ci-label text-on-surface-muted">Room {feedback.booking.room?.code || 'N/A'} • {formatDate(feedback.booking.checkInDate)}</p>
                )}
                {feedback.comment && <p className="text-body-md">{feedback.comment}</p>}

                {respondingTo === id ? (
                  <div className="space-y-3">
                    <textarea value={responseText} onChange={(e) => setResponseText(e.target.value)} placeholder="Write your response..." rows="3" maxLength={1000} className="ci-input" />
                    <div className="flex gap-3">
                      <button className="ci-btn-sm" onClick={() => handleRespond(id)}>Submit Response</button>
                      <button className="ci-btn-ghost" onClick={() => { setRespondingTo(null); setResponseText(''); }}>Cancel</button>
                    </div>
                  </div>
                ) : feedback.responseFromStaff ? (
                  <div className="border-l-4 border-primary bg-surface-subtle rounded p-4 space-y-2">
                    <p className="ci-label text-primary">Your Response</p>
                    <p className="text-body-sm">{feedback.responseFromStaff}</p>
                    <button
                      className="text-body-sm text-primary hover:underline"
                      onClick={() => {
                        setRespondingTo(id);
                        setResponseText(feedback.responseFromStaff);
                      }}
                    >
                      Edit Response
                    </button>
                  </div>
                ) : (
                  <button className="ci-btn-ghost" onClick={() => { setRespondingTo(id); setResponseText(''); }}>
                    <span className="material-symbols-outlined">reply</span>
                    Respond to Feedback
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
      <Pager pagination={pagination} onPage={setPage} />
    </PageShell>
  );
};

export default AdminFeedbackManagement;

