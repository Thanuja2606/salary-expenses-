// ============================================
// src/pages/Profile.js
// ============================================
import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { updateProfile, changePassword } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    salary: user?.salary || '',
    currency: user?.currency || 'INR'
  });

  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPass, setLoadingPass] = useState(false);
  const [passErrors, setPassErrors] = useState({});

  const handleProfileChange = (e) => {
    setProfileForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePassChange = (e) => {
    setPassForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setPassErrors(prev => ({ ...prev, [e.target.name]: '' }));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setLoadingProfile(true);
    try {
      const { data } = await updateProfile({
        name: profileForm.name,
        salary: Number(profileForm.salary),
        currency: profileForm.currency
      });
      updateUser(data.user);
      toast.success('Profile updated successfully! ✅');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoadingProfile(false);
    }
  };

  const handlePassSave = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!passForm.currentPassword) errs.currentPassword = 'Enter current password';
    if (!passForm.newPassword || passForm.newPassword.length < 6) errs.newPassword = 'Min 6 characters';
    if (passForm.newPassword !== passForm.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    if (Object.keys(errs).length) { setPassErrors(errs); return; }

    setLoadingPass(true);
    try {
      await changePassword({ currentPassword: passForm.currentPassword, newPassword: passForm.newPassword });
      toast.success('Password changed successfully! 🔐');
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoadingPass(false);
    }
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const fmt = (v) => v ? `₹${Number(v).toLocaleString('en-IN')}` : 'Not set';

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>Profile</h2>
        <p>Manage your account and salary settings</p>
      </div>

      <div className="page-content">
        <div style={{ maxWidth: 600 }}>

          {/* ---- User Card ---- */}
          <div className="card" style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{
                width: 64, height: 64, borderRadius: '50%',
                background: 'var(--accent-green-dim)',
                border: '2px solid var(--accent-green)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 800,
                color: 'var(--accent-green)', flexShrink: 0
              }}>
                {initials}
              </div>
              <div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.2rem' }}>{user?.name}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{user?.email}</p>
                <div style={{ display: 'flex', gap: 10, marginTop: 6, flexWrap: 'wrap' }}>
                  <span className="stat-badge blue">
                    💼 Salary: {fmt(user?.salary)}
                  </span>
                  <span className="stat-badge green">
                    💱 {user?.currency || 'INR'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ---- Salary Info Box ---- */}
          {(!user?.salary || user?.salary === 0) && (
            <div className="alert alert-warning" style={{ marginBottom: 24 }}>
              <span className="alert-icon">⚠️</span>
              <div>
                <p className="alert-title">Salary not configured</p>
                <p className="alert-msg">Set your monthly salary below to unlock smart insights, budget alerts, and the 50-30-20 rule analysis.</p>
              </div>
            </div>
          )}

          {/* ---- Profile Form ---- */}
          <div className="card" style={{ marginBottom: 24 }}>
            <p className="card-title">👤 Personal Details</p>
            <form onSubmit={handleProfileSave}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  value={profileForm.name}
                  onChange={handleProfileChange}
                  placeholder="Your full name"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">
                    Monthly Salary
                    <span style={{ color: 'var(--accent-green)', marginLeft: 4 }}>★ Important</span>
                  </label>
                  <input
                    type="number"
                    name="salary"
                    className="form-input"
                    value={profileForm.salary}
                    onChange={handleProfileChange}
                    placeholder="e.g. 50000"
                    min="0"
                  />
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    Used for expense % analysis and budget recommendations
                  </p>
                </div>

                <div className="form-group">
                  <label className="form-label">Currency</label>
                  <select name="currency" className="form-select" value={profileForm.currency} onChange={handleProfileChange}>
                    <option value="INR">₹ INR — Indian Rupee</option>
                    <option value="USD">$ USD — US Dollar</option>
                    <option value="EUR">€ EUR — Euro</option>
                    <option value="GBP">£ GBP — British Pound</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  value={user?.email || ''}
                  disabled
                  style={{ opacity: 0.5, cursor: 'not-allowed' }}
                />
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Email cannot be changed
                </p>
              </div>

              <button type="submit" className="btn btn-primary" disabled={loadingProfile}>
                {loadingProfile ? '⏳ Saving...' : '💾 Save Profile'}
              </button>
            </form>
          </div>

          {/* ---- Change Password ---- */}
          <div className="card">
            <p className="card-title">🔐 Change Password</p>
            <form onSubmit={handlePassSave}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input
                  type="password"
                  name="currentPassword"
                  className="form-input"
                  placeholder="Enter current password"
                  value={passForm.currentPassword}
                  onChange={handlePassChange}
                />
                {passErrors.currentPassword && <p className="form-error">{passErrors.currentPassword}</p>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input
                    type="password"
                    name="newPassword"
                    className="form-input"
                    placeholder="Min. 6 characters"
                    value={passForm.newPassword}
                    onChange={handlePassChange}
                  />
                  {passErrors.newPassword && <p className="form-error">{passErrors.newPassword}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    className="form-input"
                    placeholder="Repeat new password"
                    value={passForm.confirmPassword}
                    onChange={handlePassChange}
                  />
                  {passErrors.confirmPassword && <p className="form-error">{passErrors.confirmPassword}</p>}
                </div>
              </div>

              <button type="submit" className="btn btn-secondary" disabled={loadingPass}>
                {loadingPass ? '⏳ Updating...' : '🔑 Update Password'}
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}
