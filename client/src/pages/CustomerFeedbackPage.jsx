/**
 * @fileoverview Customer feedback page - submit and view own feedback
 * @module pages/CustomerFeedbackPage
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import api from '../services/api';
import Loader from '../components/Loader';
import PageShell from '../components/PageShell';

const CustomerFeedbackPage = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const [feedbacks, setFeedbacks] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [formData, setFormData] = useState({
    rating: 5,
    comment: '',
    bookingId: '',
  });

  useEffect(() => {
    if (user?.role === 'customer') {
      fetchFeedbacks();
      fetchBookings();
    }
  }, [user]);

  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      const response = await api.get('/feedback/my-feedback');
      setFeedbacks(response.data.data.feedbacks || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch feedback');
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      const response = await api.get('/bookings/my-bookings?limit=100');
      setBookings(response.data.data.bookings || []);
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'rating' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    try {
      const feedbackData = {
        rating: Number(formData.rating),
        comment: formData.comment.trim(),
        bookingId: formData.bookingId || undefined,
      };

      await api.post('/feedback', feedbackData);

      const successText = 'Feedback submitted successfully!';
      showNotification(successText, 'success');
      setSuccessMessage(successText);
      setFormData({
        rating: 5,
        comment: '',
        bookingId: '',
      });
      fetchFeedbacks();
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to submit feedback';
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

  if (user?.role !== 'customer') {
    return <PageShell title="Feedback"><div className="ci-error">Customer access required</div></PageShell>;
  }


  const Stars = ({ value, size = '' }) => (
    <span className={`text-crimson tracking-wider ${size}`} aria-label={`${value} out of 5`}>
      {renderStars(value)}
    </span>
  );

  return (
    <PageShell title="Share your experience" image="/images/spa-lounge.jpg">
      {error && <div className="ci-error">{error}</div>}
      {successMessage && <div className="ci-success">{successMessage}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-5 ci-card shadow-md p-6 space-y-5">
          <h2 className="font-headline text-title-sm uppercase">Submit Feedback</h2>
          <div className="space-y-2">
            <span className="ci-label">Rating *</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <label key={star} className="cursor-pointer">
                  <input type="radio" name="rating" value={star} checked={formData.rating === star} onChange={handleInputChange} required className="sr-only" />
                  <span className={`material-symbols-outlined text-[32px] ${star <= formData.rating ? 'text-crimson' : 'text-outline-strong'}`} style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                </label>
              ))}
              <span className="ml-2 text-body-sm text-on-surface-muted">{formData.rating}/5</span>
            </div>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="ci-label">Booking (Optional)</span>
            <select name="bookingId" value={formData.bookingId} onChange={handleInputChange} className="w-full rounded border border-outline-strong bg-surface px-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary">
              <option value="">Select a booking (optional)</option>
              {bookings
                .filter((b) => b.status !== 'cancelled')
                .map((booking) => (
                  <option key={booking._id || booking.id} value={booking._id || booking.id}>
                    Room {booking.room?.code} - {formatDate(booking.checkInDate)}
                  </option>
                ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="ci-label">Comment</span>
            <textarea name="comment" value={formData.comment} onChange={handleInputChange} rows="5" placeholder="Share your experience..." maxLength={1000} className="w-full rounded border border-outline-strong bg-surface px-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary" />
            <span className="text-body-sm text-on-surface-muted text-right">{formData.comment.length}/1000 characters</span>
          </label>
          <button type="submit" className="ci-btn w-full">Submit Feedback</button>
        </form>

        <section className="lg:col-span-7 space-y-4">
          <h2 className="font-headline text-title-sm uppercase">My Feedback History</h2>
          {loading && feedbacks.length === 0 ? (
            <Loader />
          ) : feedbacks.length === 0 ? (
            <div className="ci-card p-8 text-center text-on-surface-muted">
              <p>You haven't submitted any feedback yet.</p>
              <p className="text-body-sm mt-1">Share your experience to help us improve!</p>
            </div>
          ) : (
            feedbacks.map((feedback) => (
              <article key={feedback._id || feedback.id} className="ci-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Stars value={feedback.rating} size="text-headline-md" />
                    <span className="text-body-sm text-on-surface-muted">({feedback.rating}/5)</span>
                  </div>
                  <span className="text-body-sm text-on-surface-muted">{formatDate(feedback.createdAt)}</span>
                </div>
                {feedback.booking && (
                  <p className="ci-label text-on-surface-muted">
                    Room {feedback.booking.room?.code || 'N/A'} • {formatDate(feedback.booking.checkInDate)}
                  </p>
                )}
                {feedback.comment && <p className="text-body-md">{feedback.comment}</p>}
                {feedback.responseFromStaff && (
                  <div className="border-l-4 border-primary bg-surface-subtle rounded p-4">
                    <p className="ci-label text-primary mb-1">Response from CheckInn</p>
                    <p className="text-body-sm">{feedback.responseFromStaff}</p>
                  </div>
                )}
              </article>
            ))
          )}
        </section>
      </div>
    </PageShell>
  );
};

export default CustomerFeedbackPage;

