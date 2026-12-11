/**
 * @fileoverview Admin settings page for system configuration
 * @module pages/AdminSettingsPage
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import api from '../services/api';
import { loadHotelSettings } from '../utils/formatCurrency';
import PageShell, { StatusChip, FormField, EmptyState } from '../components/PageShell';
import Loader from '../components/Loader';

const AdminSettingsPage = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const [settings, setSettings] = useState({
    defaultTaxRate: 10,
    currencySymbol: '৳',
    defaultCheckInTime: '14:00',
    defaultCheckOutTime: '11:00',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [sendingReminders, setSendingReminders] = useState(false);
  const [sendingPromotion, setSendingPromotion] = useState(false);
  const [promotionData, setPromotionData] = useState({
    title: '',
    message: '',
    filterByPastBookings: false,
  });

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchSettings();
    }
  }, [user]);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/settings');
      setSettings(response.data.data.settings);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch settings');
      showNotification('Failed to load settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const updateData = {
        defaultTaxRate: parseFloat(settings.defaultTaxRate),
        currencySymbol: settings.currencySymbol,
        defaultCheckInTime: settings.defaultCheckInTime,
        defaultCheckOutTime: settings.defaultCheckOutTime,
      };

      await api.patch('/admin/settings', updateData);
      await loadHotelSettings(api);
      showNotification('Settings updated successfully', 'success');
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to update settings';
      setError(errorMsg);
      showNotification(errorMsg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSendReminders = async () => {
    if (!window.confirm('Send check-in reminders to all guests with bookings tomorrow?')) {
      return;
    }

    setSendingReminders(true);
    setError('');

    try {
      const response = await api.post('/admin/notifications/send-checkin-reminders');
      const { sent, failed, total } = response.data.data;
      showNotification(
        `Reminders sent: ${sent} successful, ${failed} failed out of ${total} total`,
        sent > 0 ? 'success' : 'error'
      );
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to send reminders';
      setError(errorMsg);
      showNotification(errorMsg, 'error');
    } finally {
      setSendingReminders(false);
    }
  };

  const handleSendPromotion = async (e) => {
    e.preventDefault();
    setError('');

    if (!promotionData.title || !promotionData.message) {
      setError('Title and message are required');
      showNotification('Please fill in all required fields', 'error');
      return;
    }

    if (!window.confirm(`Send promotion email to ${promotionData.filterByPastBookings ? 'customers with past bookings' : 'all customers'}?`)) {
      return;
    }

    setSendingPromotion(true);

    try {
      const response = await api.post('/admin/notifications/send-promotion', {
        title: promotionData.title,
        message: promotionData.message,
        filterByPastBookings: promotionData.filterByPastBookings,
      });
      const { sent, failed, total } = response.data.data;
      showNotification(
        `Promotion emails sent: ${sent} successful, ${failed} failed out of ${total} total`,
        sent > 0 ? 'success' : 'error'
      );
      setPromotionData({
        title: '',
        message: '',
        filterByPastBookings: false,
      });
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to send promotion emails';
      setError(errorMsg);
      showNotification(errorMsg, 'error');
    } finally {
      setSendingPromotion(false);
    }
  };

  const handlePromotionInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPromotionData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  if (user?.role !== 'admin') {
    return <PageShell title="Settings"><div className="ci-error">Admin access required</div></PageShell>;
  }


  const Card = ({ icon, title, children }) => (
    <section className="ci-card shadow-md overflow-hidden">
      <header className="bg-charcoal text-on-charcoal px-6 py-4 flex items-center gap-2">
        <span className="material-symbols-outlined text-crimson">{icon}</span>
        <h2 className="font-headline text-title-sm uppercase">{title}</h2>
      </header>
      <div className="p-6 space-y-4">{children}</div>
    </section>
  );
  const Help = ({ children }) => <span className="text-body-sm text-on-surface-muted">{children}</span>;

  return (
    <PageShell title="System Settings" image="/images/pool-evening.jpg">
      <p className="text-body-md text-on-surface-muted -mb-6">Configure basic system settings and defaults.</p>
      {error && <div className="ci-error">{error}</div>}

      {loading ? (
        <Loader />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card icon="account_balance" title="Financial Settings">
              <FormField label="Default Tax Rate (%)">
                <input type="number" id="defaultTaxRate" name="defaultTaxRate" value={settings.defaultTaxRate} onChange={handleInputChange} min="0" max="100" step="0.01" required className="ci-input" />
                <Help>Enter a value between 0 and 100</Help>
              </FormField>
              <FormField label="Currency Symbol">
                <input type="text" id="currencySymbol" name="currencySymbol" value={settings.currencySymbol} onChange={handleInputChange} maxLength="5" required className="ci-input" />
                <Help>Symbol used for currency display (e.g., ৳, BDT)</Help>
              </FormField>
            </Card>
            <Card icon="schedule" title="Check-in / Check-out Times">
              <FormField label="Default Check-in Time">
                <input type="time" id="defaultCheckInTime" name="defaultCheckInTime" value={settings.defaultCheckInTime} onChange={handleInputChange} required className="ci-input" />
                <Help>24-hour format (HH:mm)</Help>
              </FormField>
              <FormField label="Default Check-out Time">
                <input type="time" id="defaultCheckOutTime" name="defaultCheckOutTime" value={settings.defaultCheckOutTime} onChange={handleInputChange} required className="ci-input" />
                <Help>24-hour format (HH:mm)</Help>
              </FormField>
            </Card>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="ci-btn" disabled={saving}>{saving ? 'Saving...' : 'Save Settings'}</button>
            <button type="button" className="ci-btn-ghost" onClick={fetchSettings} disabled={saving}>Reset to Saved</button>
          </div>
        </form>
      )}

      <Card icon="mail" title="Email Notifications">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-surface-subtle border border-outline rounded p-5 space-y-3">
            <h3 className="font-headline text-title-sm">Check-in Reminders</h3>
            <p className="text-body-sm text-on-surface-muted">Send check-in reminder emails to all guests with bookings scheduled for tomorrow.</p>
            <button type="button" className="ci-btn-sm" onClick={handleSendReminders} disabled={sendingReminders}>
              {sendingReminders ? 'Sending...' : 'Send Check-in Reminders'}
            </button>
          </div>
          <form onSubmit={handleSendPromotion} className="bg-surface-subtle border border-outline rounded p-5 space-y-4">
            <h3 className="font-headline text-title-sm">Promotion Emails</h3>
            <p className="text-body-sm text-on-surface-muted">Send promotional emails to all customers or only those with past bookings.</p>
            <FormField label="Promotion Title *">
              <input type="text" id="promotionTitle" name="title" value={promotionData.title} onChange={handlePromotionInputChange} placeholder="e.g., Special Summer Offer" required className="ci-input" />
            </FormField>
            <FormField label="Promotion Message *">
              <textarea id="promotionMessage" name="message" value={promotionData.message} onChange={handlePromotionInputChange} placeholder="Enter your promotion message here..." required rows="4" className="ci-input" />
            </FormField>
            <label className="inline-flex items-center gap-2 text-body-md cursor-pointer">
              <input type="checkbox" name="filterByPastBookings" checked={promotionData.filterByPastBookings} onChange={handlePromotionInputChange} className="rounded border-outline-strong text-primary focus:ring-primary" />
              Only send to customers with past bookings
            </label>
            <div>
              <button type="submit" className="ci-btn-sm" disabled={sendingPromotion}>{sendingPromotion ? 'Sending...' : 'Send Promotion Emails'}</button>
            </div>
          </form>
        </div>
      </Card>
    </PageShell>
  );
};

export default AdminSettingsPage;

