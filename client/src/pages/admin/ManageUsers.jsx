import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { Search, Users, Building2, Shield, Trash2 } from 'lucide-react';

export default function ManageUsers() {
  const [users,   setUsers]   = useState([]);
  const [search,  setSearch]  = useState('');
  const [role,    setRole]    = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    api.get('/admin/users').then(({ data }) => { setUsers(data.users || []); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const filtered = users.filter(u =>
    (!role || u.role === role) &&
    (!search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
  );

  const toggle = async (id) => {
    try { await api.put(`/admin/users/${id}/toggle`); toast.success('Updated'); load(); }
    catch { toast.error('Failed'); }
  };

  const del = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try { await api.delete(`/admin/users/${id}`); toast.success('User deleted'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  if (loading) return <div className="loading-wrap"><div className="loading-spinner" /></div>;

  const cnt = r => users.filter(u => u.role === r).length;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Manage Users</h1>
        <p className="page-subtitle">{users.length} registered users on the platform</p>
      </div>

      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {[
          { label: 'Students',  value: cnt('student'),   Icon: Users,     color: 'var(--accent2)' },
          { label: 'Recruiters',value: cnt('recruiter'), Icon: Building2, color: 'var(--yellow)'  },
          { label: 'Admins',    value: cnt('admin'),     Icon: Shield,    color: 'var(--red)'     },
        ].map(({ label, value, Icon, color }, i) => (
          <div key={i} className="stat-card">
            <Icon size={20} color={color} />
            <div className="stat-value" style={{ color, fontSize: 28 }}>{value}</div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 18 }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)', pointerEvents: 'none' }} />
          <input className="form-input" style={{ paddingLeft: 38 }} placeholder="Search by name or email…"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: 160 }} value={role} onChange={e => setRole(e.target.value)}>
          <option value="">All Roles</option>
          <option value="student">Students</option>
          <option value="recruiter">Recruiters</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Name</th><th>Email</th><th>Role</th><th>College / Company</th>
              <th>Status</th><th>Joined</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(u => (
              <tr key={u._id}>
                <td style={{ color: 'var(--text)', fontWeight: 600 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent),var(--accent3))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    {u.name}
                  </div>
                </td>
                <td>{u.email}</td>
                <td>
                  <span className={`badge ${u.role === 'student' ? 'badge-primary' : u.role === 'recruiter' ? 'badge-warning' : 'badge-danger'}`}>
                    {u.role}
                  </span>
                </td>
                <td>{u.college || '—'}</td>
                <td>
                  <span className={`badge ${u.isVerified ? 'badge-success' : 'badge-warning'}`}>
                    {u.isVerified ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className={`btn btn-sm ${u.isVerified ? 'btn-danger' : 'btn-success'}`} onClick={() => toggle(u._id)}>
                      {u.isVerified ? 'Deactivate' : 'Activate'}
                    </button>
                    {u.role !== 'admin' && (
                      <button className="btn btn-danger btn-sm" onClick={() => del(u._id, u.name)} title="Delete user">
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="empty-state" style={{ padding: '40px 0' }}>
            <Users size={36} /><h3>No users found</h3>
          </div>
        )}
      </div>
    </div>
  );
}
