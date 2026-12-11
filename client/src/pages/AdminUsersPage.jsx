/**
 * @fileoverview Admin users management page
 * @module pages/AdminUsersPage
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import api from '../services/api';
import PageShell, { Pager, StatusChip, FormField, EmptyState } from '../components/PageShell';
import Loader from '../components/Loader';
import UserEditDelete from '../components/UserEditDelete';

const AdminUsersPage = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    role: '',
    isActive: '',
  });

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchUsers();
    }
  }, [user, filters, page]);

  // New filters start again from page 1
  useEffect(() => setPage(1), [filters]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.role) params.append('role', filters.role);
      if (filters.isActive !== '') params.append('isActive', filters.isActive);

      params.append('page', page);
      const response = await api.get(`/admin/users?${params.toString()}`);
      setPagination(response.data.data?.pagination || null);
      // Handle response structure: response.data.data.users
      const usersData = response.data?.data?.users || response.data?.users || [];
      setUsers(usersData);
      setError('');
      console.log('Fetched users:', usersData.length, 'users'); // Debug log
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      showNotification('User role updated successfully', 'success');
      fetchUsers();
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to update user role', 'error');
    }
  };

  const handleStatusChange = async (userId, currentStatus) => {
    try {
      await api.patch(`/admin/users/${userId}/status`, { isActive: !currentStatus });
      showNotification(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully`, 'success');
      fetchUsers();
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to update user status', 'error');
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
    return <PageShell title="Users"><div className="ci-error">Admin access required</div></PageShell>;
  }


  return (
    <PageShell title="User Management" image="/images/lobby-concierge.jpg">
      <section className="ci-card shadow-md p-5 flex flex-wrap items-end gap-4">
        <FormField label="Role" className="w-48">
          <select value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })} className="ci-input">
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="staff">Staff</option>
            <option value="customer">Customer</option>
          </select>
        </FormField>
        <FormField label="Status" className="w-48">
          <select value={filters.isActive} onChange={(e) => setFilters({ ...filters, isActive: e.target.value })} className="ci-input">
            <option value="">All</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </FormField>
        <button className="ci-btn-ghost py-3" onClick={() => setFilters({ role: '', isActive: '' })}>Clear Filters</button>
      </section>

      {error && <div className="ci-error">{error}</div>}

      {loading && users.length === 0 ? (
        <Loader />
      ) : (
        <div className="ci-card shadow-md overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>{['Name', 'Email', 'Role', 'Status', 'Created', 'Actions'].map((h) => <th key={h} className="ci-th">{h}</th>)}</tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr><td colSpan="6" className="ci-td text-center text-on-surface-muted py-10">No users found</td></tr>
              ) : (
                users.map((userItem) => {
                  const id = userItem._id || userItem.id;
                  const isSelf = userItem._id === user?.id || userItem.id === user?.id;
                  return (
                    <tr key={id} className="hover:bg-surface-subtle">
                      <td className="ci-td">
                        <div className="flex items-center gap-3">
                          <span className="w-9 h-9 rounded-full bg-charcoal text-on-charcoal flex items-center justify-center font-headline text-title-sm shrink-0">
                            {(userItem.name || '?').charAt(0).toUpperCase()}
                          </span>
                          <span className="font-medium">{userItem.name}</span>
                        </div>
                      </td>
                      <td className="ci-td text-on-surface-muted">{userItem.email}</td>
                      <td className="ci-td">
                        <select value={userItem.role} onChange={(e) => handleRoleChange(id, e.target.value)} disabled={isSelf} className="rounded border border-outline-strong bg-surface pl-2.5 pr-8 py-1.5 text-body-sm focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60">
                          <option value="admin">Admin</option>
                          <option value="staff">Staff</option>
                          <option value="customer">Customer</option>
                        </select>
                      </td>
                      <td className="ci-td"><StatusChip status={userItem.isActive ? 'active' : 'inactive'} /></td>
                      <td className="ci-td text-body-sm whitespace-nowrap">{formatDate(userItem.createdAt)}</td>
                      <td className="ci-td">
                        <div className="flex flex-wrap gap-2">
                          <button className={userItem.isActive ? 'ci-btn-ghost' : 'ci-btn-sm'} onClick={() => handleStatusChange(id, userItem.isActive)} disabled={isSelf}>
                            {userItem.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                          <UserEditDelete person={userItem} isSelf={isSelf} onChanged={fetchUsers} />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
      <Pager pagination={pagination} onPage={setPage} />
    </PageShell>
  );
};

export default AdminUsersPage;

