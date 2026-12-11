/**
 * @fileoverview Profile page for every role: edit name/email, change password
 * @module pages/ProfilePage
 */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import api from '../services/api';
import PageShell, { SectionTitle, FormField, InfoRow } from '../components/PageShell';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const { showNotification } = useNotification();
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [profileError, setProfileError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [saving, setSaving] = useState(false);
  const [changing, setChanging] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    setSaving(true);
    try {
      const response = await api.patch('/users/me', profile);
      updateUser(response.data.data.user);
      showNotification('Profile updated', 'success');
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }
    setChanging(true);
    try {
      await api.patch('/users/me/password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showNotification('Password changed', 'success');
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setChanging(false);
    }
  };

  return (
    <PageShell title="My Profile" image="/images/lobby-concierge.jpg">
      <section>
        <SectionTitle>Account</SectionTitle>
        <div className="grid gap-8 md:grid-cols-2">
          <form onSubmit={saveProfile} className="ci-card p-6 space-y-4">
            <h3 className="font-headline text-headline-md">Personal details</h3>
            {profileError && <div className="ci-error">{profileError}</div>}
            <FormField label="Full Name">
              <input className="ci-input" value={profile.name} required maxLength={100}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
            </FormField>
            <FormField label="Email">
              <input className="ci-input" type="email" value={profile.email} required
                onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
            </FormField>
            <div className="border-t border-outline pt-3 space-y-1">
              <InfoRow label="Role"><span className="capitalize">{user?.role}</span></InfoRow>
              {user?.createdAt && <InfoRow label="Member since">{new Date(user.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</InfoRow>}
            </div>
            <button type="submit" className="ci-btn w-full" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
          </form>

          <form onSubmit={changePassword} className="ci-card p-6 space-y-4">
            <h3 className="font-headline text-headline-md">Change password</h3>
            {passwordError && <div className="ci-error">{passwordError}</div>}
            <FormField label="Current Password">
              <input className="ci-input" type="password" required autoComplete="current-password" value={passwords.currentPassword}
                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} />
            </FormField>
            <FormField label="New Password">
              <input className="ci-input" type="password" required minLength={6} autoComplete="new-password" value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} />
            </FormField>
            <FormField label="Confirm New Password">
              <input className="ci-input" type="password" required minLength={6} autoComplete="new-password" value={passwords.confirmPassword}
                onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })} />
            </FormField>
            <button type="submit" className="ci-btn w-full" disabled={changing}>{changing ? 'Changing...' : 'Change Password'}</button>
          </form>
        </div>
      </section>
    </PageShell>
  );
};

export default ProfilePage;
