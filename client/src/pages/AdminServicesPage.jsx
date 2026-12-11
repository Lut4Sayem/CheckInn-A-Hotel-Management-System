/**
 * @fileoverview Admin services management page
 * @module pages/AdminServicesPage
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Loader from '../components/Loader';
import formatCurrency from '../utils/formatCurrency';
import PageShell, { StatusChip, FormField, EmptyState } from '../components/PageShell';
import { getServiceImage } from '../utils/roomImages';

const AdminServicesPage = () => {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    isActive: true,
  });

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchServices();
    }
  }, [user]);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const response = await api.get('/services?limit=100');
      setServices(response.data.data.services || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch services');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const serviceData = {
        name: formData.name,
        description: formData.description,
        price: Number(formData.price),
        isActive: formData.isActive,
      };

      if (editingService) {
        await api.put(`/services/${editingService.id}`, serviceData);
      } else {
        await api.post('/services', serviceData);
      }

      setShowForm(false);
      setEditingService(null);
      setFormData({
        name: '',
        description: '',
        price: '',
        isActive: true,
      });
      fetchServices();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save service');
    }
  };

  const handleEdit = (service) => {
    setEditingService({ id: service._id || service.id });
    setFormData({
      name: service.name,
      description: service.description || '',
      price: service.price,
      isActive: service.isActive,
    });
    setShowForm(true);
  };

  const handleDelete = async (serviceId) => {
    if (!window.confirm('Are you sure you want to delete this service?')) {
      return;
    }

    try {
      await api.delete(`/services/${serviceId}`);
      fetchServices();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete service');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingService(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      isActive: true,
    });
  };

  if (user?.role !== 'admin') {
    return <PageShell title="Services"><div className="ci-error">Admin access required</div></PageShell>;
  }


  return (
    <PageShell title="Service Management" image="/images/spa-lounge.jpg">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-body-md text-on-surface-muted">Manage additional services such as laundry, meals and spa.</p>
        <button className="ci-btn-sm" onClick={() => setShowForm(true)} disabled={showForm}>
          <span className="material-symbols-outlined">add</span>
          Add New Service
        </button>
      </div>

      {error && <div className="ci-error">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className={showForm ? 'lg:col-span-8' : 'lg:col-span-12'}>
          {loading ? (
            <Loader />
          ) : services.length === 0 ? (
            <EmptyState>No services found. Create your first service!</EmptyState>
          ) : (
            <div className={`grid grid-cols-1 sm:grid-cols-2 ${showForm ? '' : 'lg:grid-cols-4'} gap-6`}>
              {services.map((service) => (
                <article key={service._id || service.id} className="ci-card shadow-md overflow-hidden flex flex-col">
                  <div className="relative">
                    <img src={getServiceImage(service.name)} alt="" className="w-full h-40 object-cover" />
                    <span className="absolute top-3 left-3"><StatusChip status={service.isActive ? 'active' : 'inactive'} /></span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col gap-2">
                    <h3 className="font-headline text-title-sm uppercase">{service.name}</h3>
                    {service.description && <p className="text-body-sm text-on-surface-muted">{service.description}</p>}
                    <p className="font-headline text-headline-md text-primary tabular-nums">{formatCurrency(service.price)}</p>
                    <div className="flex gap-2 mt-auto pt-3 border-t border-outline">
                      <button className="ci-btn-sm flex-1" onClick={() => handleEdit(service)}>Edit</button>
                      <button className="ci-btn-ghost flex-1" onClick={() => handleDelete(service._id || service.id)}>Delete</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {showForm && (
          <aside className="lg:col-span-4 ci-card shadow-lg p-6 lg:sticky lg:top-6">
            <h2 className="font-headline text-headline-md mb-5">{editingService ? 'Edit Service' : 'Create New Service'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <FormField label="Service Name *">
                <input type="text" name="name" value={formData.name} onChange={handleInputChange} required placeholder="e.g., Room Service" className="ci-input" />
              </FormField>
              <FormField label="Description">
                <textarea name="description" value={formData.description} onChange={handleInputChange} rows="3" placeholder="Service description" className="ci-input" />
              </FormField>
              <FormField label="Price *">
                <input type="number" name="price" value={formData.price} onChange={handleInputChange} required min="0" step="0.01" placeholder="0.00" className="ci-input" />
              </FormField>
              <label className="inline-flex items-center gap-2 text-body-md">
                <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleInputChange} className="rounded border-outline-strong text-primary focus:ring-primary" />
                Active
              </label>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="ci-btn flex-1">{editingService ? 'Update Service' : 'Create Service'}</button>
                <button type="button" className="ci-btn-ghost" onClick={handleCancel}>Cancel</button>
              </div>
            </form>
          </aside>
        )}
      </div>
    </PageShell>
  );
};

export default AdminServicesPage;

