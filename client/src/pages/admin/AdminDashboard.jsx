import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { Users, Briefcase, Building2, CheckCircle, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function AdminDashboard() {
  const navigate       = useNavigate();
  const [data, setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(({ data: d }) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-wrap"><div className="loading-spinner" /></div>;
  if (!data)   return <div className="empty-state"><h3>Could not load dashboard</h3></div>;

  const { stats, recentJobs = [], recentStudents = [], collegeWise = [] } = data;
  const chartData = collegeWise.map(c => ({ name: (c._id || 'N/A').substring(0, 14), students: c.count }));

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">Platform-wide overview — all colleges & recruiters</p>
      </div>

      <div className="stats-grid">
        {[
          { label: 'Total Students',  value: stats.totalStudents,  Icon: Users,       color: 'var(--accent2)' },
          { label: 'Recruiters',      value: stats.totalRecruiters,Icon: Building2,   color: 'var(--accent3)' },
          { label: 'Total Jobs',      value: stats.totalJobs,      Icon: Briefcase,   color: 'var(--yellow)'  },
          { label: 'Active Jobs',     value: stats.activeJobs,     Icon: Briefcase,   color: 'var(--green)'   },
          { label: 'Placed Students', value: stats.placedStudents, Icon: CheckCircle, color: 'var(--green)'   },
        ].map(({ label, value, Icon, color }, i) => (
          <div key={i} className="stat-card">
            <Icon size={22} color={color} />
            <div className="stat-value" style={{ color }}>{value}</div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ gap: 24, marginBottom: 24 }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <h3 style={{ fontSize: 15 }}>Recent Job Postings</h3>
          </div>
          {recentJobs.length === 0 ? (
            <p style={{ color: 'var(--text3)', fontSize: 14 }}>No jobs yet</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {recentJobs.map(job => (
                <div key={job._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'var(--bg3)', borderRadius: 9 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{job.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>{new Date(job.createdAt).toLocaleDateString('en-IN')}</div>
                  </div>
                  <span className={`badge ${job.isActive ? 'badge-success' : 'badge-danger'}`}>{job.isActive ? 'Active' : 'Closed'}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <h3 style={{ fontSize: 15 }}>Recent Registrations</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/admin/users')}>
              All Users <ArrowRight size={13} />
            </button>
          </div>
          {recentStudents.length === 0 ? (
            <p style={{ color: 'var(--text3)', fontSize: 14 }}>No students yet</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {recentStudents.map(u => (
                <div key={u._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 14px', background: 'var(--bg3)', borderRadius: 9 }}>
                  <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent),var(--accent3))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{u.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>{u.email}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {chartData.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: 20, fontSize: 15 }}>Students by College</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} margin={{ left: -10 }}>
              <XAxis dataKey="name" stroke="var(--text3)" fontSize={11} tick={{ fill: 'var(--text3)' }} />
              <YAxis stroke="var(--text3)" fontSize={11} tick={{ fill: 'var(--text3)' }} allowDecimals={false} />
              <Tooltip
                contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontSize: 13 }}
                cursor={{ fill: 'rgba(108,99,255,.08)' }}
              />
              <Bar dataKey="students" radius={[5, 5, 0, 0]}>
                {chartData.map((_, i) => <Cell key={i} fill={i % 2 === 0 ? 'var(--accent)' : 'var(--accent3)'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
