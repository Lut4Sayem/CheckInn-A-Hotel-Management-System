/**
 * @fileoverview Admin staff accounts management page
 * @module pages/AdminStaffAccountsPage
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import api from '../services/api';
import PageShell, { Pager, StatusChip, FormField, EmptyState } from '../components/PageShell';
import Loader from '../components/Loader';
import UserEditDelete from '../components/UserEditDelete';

const AdminStaffAccountsPage = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [filters, setFilters] = useState({
    isActive: '',
  });

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchStaff();
    }
  }, [user, filters, page]);

  // New filters start again from page 1
  useEffect(() => setPage(1), [filters]);

  const fetchStaff = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.isActive !== '') params.append('isActive', filters.isActive);

      params.append('page', page);
      const response = await api.get(`/admin/staff?${params.toString()}`);
      setPagination(response.data.data?.pagination || null);
      setStaff(response.data.data.staff || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch staff accounts');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      await api.post('/admin/staff', formData);
      showNotification('Staff account created successfully', 'success');
      setFormData({ name: '', email: '', password: '' });
      setShowForm(false);
      fetchStaff();
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to create staff account';
      setError(errorMsg);
      showNotification(errorMsg, 'error');
    }
  };

  const handleStatusChange = async (staffId, currentStatus) => {
    try {
      await api.patch(`/admin/users/${staffId}/status`, { isActive: !currentStatus });
      showNotification(`Staff ${!currentStatus ? 'activated' : 'deactivated'} successfully`, 'success');
      fetchStaff();
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to update staff status', 'error');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (user?.role !== 'admin') {
    return <PageShell title="Staff Accounts"><div className="ci-error">Admin access required</div></PageShell>;
  }


  const resetForm = () => {
    setShowForm(false);
    setFormData({ name: '', email: '', password: '' });
    setError('');
  };

  return (
    <PageShell title="Staff Accounts" image="/images/lobby-concierge.jpg">
      <section className="ci-card shadow-md p-5 flex flex-wrap items-end gap-4">
        <FormField label="Status" className="w-48">
          <select value={filters.isActive} onChange={(e) => setFilters({ ...filters, isActive: e.target.value })} className="ci-input">
            <option value="">All</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </FormField>
        <button className="ci-btn-ghost py-3" onClick={() => setFilters({ isActive: '' })}>Clear Filters</button>
        <button className="ci-btn-sm ml-auto py-3" onClick={() => (showForm ? resetForm() : setShowForm(true))}>
          <span className="material-symbols-outlined">{showForm ? 'close' : 'person_add'}</span>
          {showForm ? 'Cancel' : 'Create New Staff'}
        </button>
      </section>

      {error && !showForm && <div className="ci-error">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className={showForm ? 'lg:col-span-8' : 'lg:col-span-12'}>
          {loading && staff.length === 0 ? (
            <Loader />
          ) : (
            <div className="ci-card shadow-md overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>{['Name', 'Email', 'Status', 'Created', 'Actions'].map((h) => <th key={h} className="ci-th">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {staff.length === 0 ? (
                    <tr><td colSpan="5" className="ci-td text-center text-on-surface-muted py-10">No staff accounts found</td></tr>
                  ) : (
                    staff.map((staffMember) => (
                      <tr key={staffMember._id || staffMember.id} className="hover:bg-surface-subtle">
                        <td className="ci-td">
                          <div className="flex items-center gap-3">
                            <span className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-headline text-title-sm shrink-0">
                              {(staffMember.name || '?').charAt(0).toUpperCase()}
                            </span>
                            <span className="font-medium">{staffMember.name}</span>
                          </div>
                        </td>
                        <td className="ci-td text-on-surface-muted">{staffMember.email}</td>
                        <td className="ci-td"><StatusChip status={staffMember.isActive ? 'active' : 'inactive'} /></td>
                        <td className="ci-td text-body-sm whitespace-nowrap">{formatDate(staffMember.createdAt)}</td>
                        <td className="ci-td">
                          <div className="flex flex-wrap gap-2">
                            <button className={staffMember.isActive ? 'ci-btn-ghost' : 'ci-btn-sm'} onClick={() => handleStatusChange(staffMember._id || staffMember.id, staffMember.isActive)}>
                              {staffMember.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                            <UserEditDelete person={staffMember} onChanged={fetchStaff} />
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
        </div>

        {showForm && (
          <aside className="lg:col-span-4 ci-card shadow-lg p-6">
            <h2 className="font-headline text-headline-md mb-5">Create New Staff Account</h2>
            <form onSubmit={handleCreateStaff} className="space-y-4">
              <FormField label="Name">
                <input type="text" id="name" name="name" value={formData.name} onChange={handleInputChange} required className="ci-input" />
              </FormField>
              <FormField label="Email">
                <input type="email" id="email" name="email" value={formData.email} onChange={handleInputChange} required className="ci-input" />
              </FormField>
              <FormField label="Temporary Password">
                <input type="password" id="password" name="password" value={formData.password} onChange={handleInputChange} required minLength="6" placeholder="Minimum 6 characters" className="ci-input" />
              </FormField>
              {error && <div className="ci-error">{error}</div>}
              <div className="flex gap-3 pt-2">
                <button type="submit" className="ci-btn flex-1">Create Staff</button>
                <button type="button" className="ci-btn-ghost" onClick={resetForm}>Cancel</button>
              </div>
            </form>
          </aside>
        )}
      </div>
    </PageShell>
  );
};

export default AdminStaffAccountsPage;

