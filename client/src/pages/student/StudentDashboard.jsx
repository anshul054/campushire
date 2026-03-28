import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { Briefcase, CheckSquare, AlertCircle, ArrowRight, MapPin, TrendingUp } from 'lucide-react';

export default function StudentDashboard() {
  const { user }    = useAuth();
  const navigate    = useNavigate();
  const [profile,   setProfile]   = useState(null);
  const [applied,   setApplied]   = useState([]);
  const [recentJobs,setRecentJobs]= useState([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/students/profile').catch(() => ({ data: { student: null } })),
      api.get('/students/applied-jobs').catch(() => ({ data: { appliedJobs: [] } })),
      api.get('/jobs').catch(() => ({ data: { jobs: [] } }))
    ]).then(([p, a, j]) => {
      setProfile(p.data.student);
      setApplied(a.data.appliedJobs || []);
      setRecentJobs((j.data.jobs || []).slice(0, 4));
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="loading-wrap"><div className="loading-spinner" /></div>;

  const shortlisted    = applied.filter(j => j.status === 'Shortlisted' || j.status === 'Selected').length;
  const profileOk      = profile?.skills?.length > 0 && profile?.resume;
  const scoreColor = s => s >= 75 ? 'var(--green)' : s >= 50 ? 'var(--yellow)' : 'var(--red)';

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="page-subtitle">Here's your placement overview</p>
      </div>

      {!profileOk && (
        <div className="alert alert-warning" style={{ marginBottom: 24, borderRadius: 12 }}>
          <AlertCircle size={20} color="var(--yellow)" style={{ flexShrink: 0, marginTop: 1 }} />
          <div style={{ flex: 1 }}>
            <strong style={{ color: 'var(--yellow)', fontSize: 14 }}>Complete your profile</strong>
            <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 2 }}>
              Upload your resume and add skills to appear in AI shortlisting
            </p>
          </div>
          <button className="btn btn-secondary btn-sm" style={{ flexShrink: 0 }} onClick={() => navigate('/student/profile')}>
            Complete <ArrowRight size={13} />
          </button>
        </div>
      )}

      <div className="stats-grid">
        {[
          { label: 'Applied',     value: applied.length,             color: 'var(--accent2)', icon: '📨' },
          { label: 'Shortlisted', value: shortlisted,                color: 'var(--green)',   icon: '✅' },
          { label: 'CGPA',        value: profile?.cgpa || '—',       color: 'var(--yellow)',  icon: '⭐' },
          { label: 'Skills',      value: profile?.skills?.length||0, color: 'var(--accent3)', icon: '💡' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div style={{ fontSize: 24 }}>{s.icon}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ gap: 24 }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <h3 style={{ fontSize: 15 }}>Recent Applications</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/student/applied')}>View All</button>
          </div>
          {applied.length === 0 ? (
            <div className="empty-state" style={{ padding: '28px 0' }}>
              <Briefcase size={36} /><h3>No applications yet</h3>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={() => navigate('/student/jobs')}>Browse Jobs</button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {applied.slice(0, 5).map(job => (
                <div key={job._id} style={{ padding: '11px 14px', background: 'var(--bg3)', borderRadius: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>{job.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text2)' }}>{job.companyName}</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                    <span className={`badge ${job.status === 'Shortlisted' || job.status === 'Selected' ? 'badge-success' : job.status === 'Rejected' ? 'badge-danger' : 'badge-primary'}`}>
                      {job.status}
                    </span>
                    {job.aiScore != null && (
                      <span style={{ fontSize: 11, fontWeight: 700, color: scoreColor(job.aiScore) }}>
                        <TrendingUp size={10} style={{ display:'inline', marginRight:2 }} />
                        {job.aiScore}%
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <h3 style={{ fontSize: 15 }}>Latest Opportunities</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/student/jobs')}>View All</button>
          </div>
          {recentJobs.length === 0 ? (
            <div className="empty-state" style={{ padding: '28px 0' }}><Briefcase size={36} /><h3>No jobs yet</h3></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {recentJobs.map(job => (
                <div key={job._id} onClick={() => navigate(`/student/jobs/${job._id}`)}
                  style={{ padding: '11px 14px', background: 'var(--bg3)', borderRadius: 10, cursor: 'pointer', transition: 'background .15s' }}
                  onMouseEnter={e => e.currentTarget.style.background='var(--surface2)'}
                  onMouseLeave={e => e.currentTarget.style.background='var(--bg3)'}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>{job.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text2)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                    <span>{job.companyName}</span>
                    <span style={{ color: 'var(--text3)' }}>·</span>
                    <MapPin size={10} /><span>{job.location}</span>
                  </div>
                  <div style={{ marginTop: 6, display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span className={`badge ${job.jobType === 'Internship' ? 'badge-warning' : 'badge-primary'}`}>{job.jobType}</span>
                    {job.ctc && <span style={{ fontSize: 11, color: 'var(--green)', fontWeight: 600 }}>{job.ctc}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
