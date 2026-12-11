/**
 * @fileoverview Edit / Delete buttons + edit modal for one user row (admin pages)
 * @module components/UserEditDelete
 */

import React, { useState } from 'react';
import api from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { Modal, FormField } from './PageShell';

const UserEditDelete = ({ person, isSelf = false, onChanged }) => {
  const { showNotification } = useNotification();
  const id = person._id || person.id;
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: person.name, email: person.email });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.patch(`/admin/users/${id}`, form);
      showNotification('Account updated', 'success');
      setEditing(false);
      onChanged();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update account');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete ${person.name}'s account? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      showNotification('Account deleted', 'success');
      onChanged();
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to delete account', 'error');
    }
  };

  return (
    <>
      <button type="button" className="ci-btn-ghost" onClick={() => { setForm({ name: person.name, email: person.email }); setError(''); setEditing(true); }}>
        Edit
      </button>
      <button type="button" className="ci-btn-ghost" onClick={handleDelete} disabled={isSelf} title={isSelf ? 'You cannot delete yourself' : 'Delete account'}>
        Delete
      </button>
      {editing && (
        <Modal title="Edit Account" onClose={() => setEditing(false)}>
          <form onSubmit={handleSave} className="space-y-4">
            {error && <div className="ci-error">{error}</div>}
            <FormField label="Full Name">
              <input className="ci-input" required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </FormField>
            <FormField label="Email">
              <input className="ci-input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </FormField>
            <div className="flex gap-3">
              <button type="submit" className="ci-btn flex-1" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
              <button type="button" className="ci-btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
};

export default UserEditDelete;
