import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from '../components/Sidebar';
import { usersApi, authApi } from '../api';

function CreateModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);
    setErrors({});
    setLoading(true);
    try {
      await authApi.register(form);
      onCreated();
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) setErrors(data.errors);
      else setAlert(data?.message || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">Create User</div>
        {alert && <div className="alert alert-error">{alert}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              className={`form-input ${errors.username ? 'error' : ''}`}
              value={form.username}
              onChange={e => setForm({ ...form, username: e.target.value })}
              placeholder="johndoe"
              autoFocus
              required
            />
            {errors.username && <div className="field-error">{errors.username}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className={`form-input ${errors.email ? 'error' : ''}`}
              type="email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="john@example.com"
              required
            />
            {errors.email && <div className="field-error">{errors.email}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className={`form-input ${errors.password ? 'error' : ''}`}
              type="password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              placeholder="min. 6 characters"
              required
            />
            {errors.password && <div className="field-error">{errors.password}</div>}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ width: 'auto' }} disabled={loading}>
              {loading ? 'Creating...' : 'Create user'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EditModal({ user, onClose, onSaved }) {
  const [form, setForm] = useState({ email: user.email || '', active: user.active ?? user.isActive ?? false });
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await usersApi.update(user.id, form);
      onSaved();
    } catch (err) {
      setAlert(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">Edit — {user.username}</div>
        {alert && <div className="alert alert-error">{alert}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className="form-input"
              type="email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select
              className="form-input"
              value={form.active ? 'true' : 'false'}
              onChange={e => setForm({ ...form, active: e.target.value === 'true' })}
            >
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ width: 'auto' }} disabled={loading}>
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteModal({ user, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      await usersApi.delete(user.id);
      onDeleted();
    } catch {}
    setLoading(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">Delete user?</div>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>
          This will permanently delete <strong style={{ color: 'var(--text)' }}>{user.username}</strong>.
          This cannot be undone.
        </p>
        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={loading}>
            {loading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [deleteUser, setDeleteUser] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await usersApi.getAll(page);
      setUsers(data.content || []);
      setTotalPages(data.totalPages || 0);
      setTotalElements(data.totalElements || 0);
    } catch {}
    setLoading(false);
  }, [page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleCreated = () => { setCreateOpen(false); fetchUsers(); };
  const handleSaved = () => { setEditUser(null); fetchUsers(); };
  const handleDeleted = () => { setDeleteUser(null); fetchUsers(); };

  const activeCount = users.filter(u => u.active || u.isActive).length;
  const adminCount  = users.filter(u => u.roles?.some(r => r.includes('ADMIN'))).length;

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <h1 className="page-title">Admin Panel</h1>
            <p className="page-subtitle">Manage all users</p>
          </div>
          <button className="btn btn-primary" style={{ width: 'auto', marginTop: 4 }} onClick={() => setCreateOpen(true)}>
            + New User
          </button>
        </div>

        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-label">Total Users</div>
            <div className="stat-value">{totalElements}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Active (this page)</div>
            <div className="stat-value">{activeCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Admins (this page)</div>
            <div className="stat-value">{adminCount}</div>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Users</div>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Roles</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td style={{ color: 'var(--muted)' }}>#{u.id}</td>
                      <td style={{ fontWeight: 500 }}>{u.username}</td>
                      <td style={{ color: 'var(--muted)' }}>{u.email}</td>
                      <td>
                        {u.roles?.map(r => (
                          <span key={r} className={`badge ${r.includes('ADMIN') ? 'badge-admin' : 'badge-user'}`} style={{ marginRight: 4 }}>
                            {r.replace('ROLE_', '')}
                          </span>
                        ))}
                      </td>
                      <td>
                        <span className={`badge ${(u.active || u.isActive) ? 'badge-active' : 'badge-inactive'}`}>
                          {(u.active || u.isActive) ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className="row" style={{ gap: 6 }}>
                          <button className="btn btn-ghost btn-sm" onClick={() => setEditUser(u)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => setDeleteUser(u)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="pagination">
              <span className="page-info">Page {page + 1} of {totalPages}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => p - 1)} disabled={page === 0}>← Prev</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => p + 1)} disabled={page >= totalPages - 1}>Next →</button>
            </div>
          )}
        </div>
      </main>

      {createOpen && <CreateModal onClose={() => setCreateOpen(false)} onCreated={handleCreated} />}
      {editUser   && <EditModal   user={editUser}   onClose={() => setEditUser(null)}   onSaved={handleSaved} />}
      {deleteUser && <DeleteModal user={deleteUser} onClose={() => setDeleteUser(null)} onDeleted={handleDeleted} />}
    </div>
  );
}
