import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { usersApi } from '../api';
import api from '../api';

export default function Dashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [editForm, setEditForm] = useState({ email: '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [editAlert, setEditAlert] = useState(null);
  const [pwAlert, setPwAlert] = useState(null);
  const [editLoading, setEditLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendSent, setResendSent] = useState(false);

  useEffect(() => {
    usersApi.getById(user.id).then(({ data }) => {
      setProfile(data);
      setEditForm({ email: data.email || '' });
    });
  }, [user.id]);

  // Poll every 4s while unverified — banner disappears automatically when verified
  useEffect(() => {
    if (!profile || profile.isEmailVerified) return;
    const interval = setInterval(() => {
      usersApi.getById(user.id).then(({ data }) => {
        if (data.isEmailVerified) {
          setProfile(prev => ({ ...prev, isEmailVerified: true }));
          clearInterval(interval);
        }
      }).catch(() => {});
    }, 4000);
    return () => clearInterval(interval);
  }, [profile?.isEmailVerified, user.id]);

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditAlert(null);
    setEditLoading(true);
    try {
      const { data } = await usersApi.update(user.id, editForm);
      setProfile(data);
      setEditAlert({ type: 'success', msg: 'Profile updated.' });
    } catch (err) {
      setEditAlert({ type: 'error', msg: err.response?.data?.message || 'Update failed' });
    } finally {
      setEditLoading(false);
    }
  };

  const handlePwSubmit = async (e) => {
    e.preventDefault();
    setPwAlert(null);
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwAlert({ type: 'error', msg: 'Passwords do not match' });
      return;
    }
    setPwLoading(true);
    try {
      await usersApi.changePassword(user.id, pwForm);
      setPwAlert({ type: 'success', msg: 'Password changed.' });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwAlert({ type: 'error', msg: err.response?.data?.message || 'Failed to change password' });
    } finally {
      setPwLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setResendLoading(true);
    try {
      await api.post('/auth/resend-verification', { email: profile.email });
      setResendSent(true);
    } catch (err) {
      setEditAlert({ type: 'error', msg: err.response?.data?.message || 'Failed to resend verification email' });
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Manage your account</p>
        </div>

        {/* Email verification warning */}
        {profile && !profile.isEmailVerified && (
          <div className="alert alert-error" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 24 }}>
            <span>⚠ Your email address is not verified. Please check your inbox.</span>
            <button
              className="btn btn-ghost btn-sm"
              style={{ whiteSpace: 'nowrap' }}
              onClick={handleResendVerification}
              disabled={resendLoading || resendSent}
            >
              {resendSent ? 'Sent ✓' : resendLoading ? 'Sending...' : 'Resend email'}
            </button>
          </div>
        )}

        {/* Profile info */}
        {profile && (
          <div className="stats-row">
            <div className="stat-card">
              <div className="stat-label">Username</div>
              <div className="stat-value" style={{ fontSize: 18 }}>{profile.username}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Role</div>
              <div className="stat-value" style={{ fontSize: 18 }}>
                {profile.roles?.map(r => (
                  <span key={r} className={`badge ${r.includes('ADMIN') ? 'badge-admin' : 'badge-user'}`}>
                    {r.replace('ROLE_', '')}
                  </span>
                ))}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Status</div>
              <div className="stat-value" style={{ fontSize: 18 }}>
                <span className={`badge ${(profile.active || profile.isActive) ? 'badge-active' : 'badge-inactive'}`}>
                  {(profile.active || profile.isActive) ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Email</div>
              <div className="stat-value" style={{ fontSize: 18 }}>
                <span className={`badge ${profile.isEmailVerified ? 'badge-active' : 'badge-inactive'}`}>
                  {profile.isEmailVerified ? 'Verified' : 'Unverified'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Edit profile */}
        <div className="card">
          <div className="card-title">Edit Profile</div>
          {editAlert && <div className={`alert alert-${editAlert.type}`}>{editAlert.msg}</div>}
          <form onSubmit={handleEditSubmit}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                className="form-input"
                type="email"
                value={editForm.email}
                onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                placeholder="your@email.com"
              />
            </div>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button className="btn btn-primary" style={{ width: 'auto' }} type="submit" disabled={editLoading}>
                {editLoading ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>

        {/* Change password */}
        <div className="card">
          <div className="card-title">Change Password</div>
          {pwAlert && <div className={`alert alert-${pwAlert.type}`}>{pwAlert.msg}</div>}
          <form onSubmit={handlePwSubmit}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input
                className="form-input"
                type="password"
                value={pwForm.currentPassword}
                onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                placeholder="••••••••"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                className="form-input"
                type="password"
                value={pwForm.newPassword}
                onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })}
                placeholder="min. 6 characters"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input
                className="form-input"
                type="password"
                value={pwForm.confirmPassword}
                onChange={e => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                placeholder="••••••••"
                required
              />
            </div>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button className="btn btn-primary" style={{ width: 'auto' }} type="submit" disabled={pwLoading}>
                {pwLoading ? 'Updating...' : 'Update password'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
