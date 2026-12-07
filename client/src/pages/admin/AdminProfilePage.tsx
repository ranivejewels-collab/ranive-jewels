import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { adminApi } from '../../services/adminApi';

export function AdminProfilePage() {
  const { admin, refreshProfile } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(admin?.name || '');
  const [email, setEmail] = useState(admin?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.updateProfile(name.trim(), email.trim());
      await refreshProfile();
      showToast('Admin profile updated', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }
    try {
      await adminApi.changePassword(currentPassword, newPassword);
      showToast('Password updated securely', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Password change failed', 'error');
    }
  };

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <p className="section-eyebrow">Security</p>
        <h1 className="font-serif text-3xl text-ranive-text">Admin Profile</h1>
      </div>

      <form
        onSubmit={handleUpdateProfile}
        className="border border-ranive-border bg-white p-6 space-y-4"
      >
        <h2 className="font-serif text-xl">Account Details</h2>
        <div>
          <label className="mb-1 block text-xs uppercase text-ranive-muted">Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-luxury"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs uppercase text-ranive-muted">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-luxury"
          />
        </div>
        <button type="submit" className="btn-primary">
          Update Profile
        </button>
      </form>

      <form
        onSubmit={handleChangePassword}
        className="border border-ranive-border bg-white p-6 space-y-4"
      >
        <h2 className="font-serif text-xl">Change Password</h2>
        <input
          type="password"
          required
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder="Current Password"
          className="input-luxury"
        />
        <input
          type="password"
          required
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="New Password (min 8 characters)"
          className="input-luxury"
        />
        <input
          type="password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm New Password"
          className="input-luxury"
        />
        <button type="submit" className="btn-dark">
          Update Password
        </button>
      </form>
    </div>
  );
}
