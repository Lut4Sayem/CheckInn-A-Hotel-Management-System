/**
 * @fileoverview Staff services page for managing services attached to bookings
 * @module pages/StaffServicesPage
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import api from '../services/api';
import Loader from '../components/Loader';
import formatCurrency from '../utils/formatCurrency';
import PageShell, { StatusChip, FormField, EmptyState } from '../components/PageShell';

const StaffServicesPage = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [serviceUsages, setServiceUsages] = useState([]);
  const [availableServices, setAvailableServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    serviceId: '',
    quantity: 1,
  });

  useEffect(() => {
    if (user && ['staff', 'admin'].includes(user.role)) {
      fetchBookings();
      fetchServices();
    }
  }, [user]);

  useEffect(() => {
    if (selectedBooking) {
      fetchServiceUsages(selectedBooking);
    }
  }, [selectedBooking]);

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

  const fetchServices = async () => {
    try {
      const response = await api.get('/services?isActive=true&limit=100');
      setAvailableServices(response.data.data.services || []);
    } catch (err) {
      console.error('Failed to fetch services:', err);
    }
  };

  const fetchServiceUsages = async (bookingId) => {
    try {
      const response = await api.get(`/service-usage/booking/${bookingId}`);
      setServiceUsages(response.data.data.serviceUsages || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch service usages');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'quantity' ? parseInt(value, 10) || 1 : value,
    }));
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.serviceId || !formData.quantity) {
      setError('Please select a service and enter quantity');
      return;
    }

    try {
      await api.post(`/service-usage/booking/${selectedBooking}`, {
        serviceId: formData.serviceId,
        quantity: formData.quantity,
      });
      showNotification('Service added successfully', 'success');
      setShowAddForm(false);
      setFormData({ serviceId: '', quantity: 1 });
      fetchServiceUsages(selectedBooking);
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to add service';
      setError(errorMsg);
      showNotification(errorMsg, 'error');
    }
  };

  const handleRemoveService = async (usageId) => {
    if (!window.confirm('Are you sure you want to remove this service?')) {
      return;
    }

    try {
      await api.delete(`/service-usage/booking/${selectedBooking}/usage/${usageId}`);
      showNotification('Service removed successfully', 'success');
      fetchServiceUsages(selectedBooking);
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to remove service';
      setError(errorMsg);
      showNotification(errorMsg, 'error');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (!user || !['staff', 'admin'].includes(user.role)) {
    return <PageShell title="Booking Services"><div className="ci-error">Staff/Admin access required</div></PageShell>;
  }


  const openBookings = bookings.filter((b) => !['cancelled', 'checked_out'].includes(b.status));

  return (
    <PageShell title="Booking Services" image="/images/express-laundry.jpg">
      {error && <div className="ci-error">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-4 space-y-4">
          <h2 className="font-headline text-title-sm uppercase">Select Booking</h2>
          {loading && bookings.length === 0 ? (
            <Loader />
          ) : openBookings.length === 0 ? (
            <EmptyState>No bookings found</EmptyState>
          ) : (
            <div className="space-y-3 max-h-[640px] overflow-y-auto pr-1">
              {openBookings.map((booking) => {
                const id = booking._id || booking.id;
                const active = selectedBooking === id;
                return (
                  <button key={id} onClick={() => setSelectedBooking(id)} className={`w-full text-left ci-card p-4 transition-colors ${active ? 'border-primary ring-1 ring-primary' : 'hover:border-primary'}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-headline text-title-sm">Booking #{String(id).slice(-8)}</span>
                      <StatusChip status={booking.status} />
                    </div>
                    <p className="text-body-sm mt-1">{booking.guest?.name || 'N/A'} • Room {booking.room?.code || 'N/A'}</p>
                    <p className="text-body-sm text-on-surface-muted">{formatDate(booking.checkInDate)} - {formatDate(booking.checkOutDate)}</p>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-8 space-y-6">
          {selectedBooking ? (
            <>
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-title-sm uppercase">Services for Booking #{String(selectedBooking).slice(-8)}</h2>
                <button className="ci-btn-sm" onClick={() => setShowAddForm(!showAddForm)}>
                  <span className="material-symbols-outlined">{showAddForm ? 'close' : 'add'}</span>
                  {showAddForm ? 'Cancel' : 'Add Service'}
                </button>
              </div>

              {showAddForm && (
                <form onSubmit={handleAddService} className="ci-card shadow-md p-5 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                  <FormField label="Service" className="sm:col-span-2">
                    <select name="serviceId" value={formData.serviceId} onChange={handleInputChange} required className="ci-input">
                      <option value="">Select a service</option>
                      {availableServices.map((service) => (
                        <option key={service._id || service.id} value={service._id || service.id}>
                          {service.name} - {formatCurrency(service.price)}
                        </option>
                      ))}
                    </select>
                  </FormField>
                  <FormField label="Quantity">
                    <input type="number" name="quantity" value={formData.quantity} onChange={handleInputChange} min="1" required className="ci-input" />
                  </FormField>
                  <button type="submit" className="ci-btn py-2.5">Add Service</button>
                </form>
              )}

              {serviceUsages.length === 0 ? (
                <EmptyState>No services added to this booking yet</EmptyState>
              ) : (
                <div className="ci-card shadow-md overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr>
                        {['Service', 'Quantity', 'Unit Price', 'Total', 'Actions'].map((h) => <th key={h} className="ci-th">{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {serviceUsages.map((usage) => (
                        <tr key={usage._id || usage.id} className="hover:bg-surface-subtle">
                          <td className="ci-td">
                            <div className="font-medium">{usage.service?.name || 'N/A'}</div>
                            {usage.service?.description && <div className="text-body-sm text-on-surface-muted">{usage.service.description}</div>}
                          </td>
                          <td className="ci-td tabular-nums">{usage.quantity}</td>
                          <td className="ci-td tabular-nums">{formatCurrency(usage.service?.price || 0)}</td>
                          <td className="ci-td tabular-nums font-medium">{formatCurrency(usage.amount)}</td>
                          <td className="ci-td">
                            <button className="ci-btn-ghost" onClick={() => handleRemoveService(usage._id || usage.id)}>Remove</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-charcoal text-on-charcoal">
                        <td colSpan="3" className="px-4 py-3 text-right font-headline text-title-sm uppercase">Total Services</td>
                        <td className="px-4 py-3 font-headline text-title-sm tabular-nums">{formatCurrency(serviceUsages.reduce((sum, u) => sum + u.amount, 0))}</td>
                        <td />
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </>
          ) : (
            <div className="relative rounded overflow-hidden min-h-[360px] flex items-center justify-center text-center">
              <img src="/images/express-laundry.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-charcoal/70" />
              <p className="relative font-script text-script-banner-mobile text-on-charcoal px-6">Select a booking to manage its services</p>
            </div>
          )}
        </section>
      </div>
    </PageShell>
  );
};

export default StaffServicesPage;

