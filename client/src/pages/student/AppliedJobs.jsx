import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { Briefcase, Calendar, TrendingUp } from 'lucide-react';

const statusColors = {
  Applied: 'badge-primary',
  Shortlisted: 'badge-success',
  Rejected: 'badge-danger',
  Selected: 'badge-success',
  Interviewing: 'badge-warning'
};

const getScoreColor = (score) => {
  if (!score) return 'var(--text3)';
  if (score >= 75) return 'var(--green)';
  if (score >= 50) return 'var(--yellow)';
  return 'var(--red)';
};

export default function AppliedJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/students/applied-jobs')
      .then(({ data }) => { setJobs(data.appliedJobs || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-wrap"><div className="loading-spinner" /></div>;

  const shortlisted = jobs.filter(j => j.status === 'Shortlisted' || j.status === 'Selected').length;
  const pending = jobs.filter(j => j.status === 'Applied').length;
  const rejected = jobs.filter(j => j.status === 'Rejected').length;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Applied Jobs</h1>
        <p className="page-subtitle">Track your application status</p>
      </div>

      <div className="stats-grid" style={{ marginBottom: 28 }}>
        {[
          { label: 'Total Applied', value: jobs.length, color: 'var(--accent2)' },
          { label: 'Shortlisted', value: shortlisted, color: 'var(--green)' },
          { label: 'Pending Review', value: pending, color: 'var(--yellow)' },
          { label: 'Rejected', value: rejected, color: 'var(--red)' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {jobs.length === 0 ? (
        <div className="empty-state">
          <Briefcase size={48} />
          <h3>No applications yet</h3>
          <p>Browse jobs and start applying!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {jobs.map(job => (
            <div key={job._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 4 }}>{job.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text2)' }}>{job.companyName} · {job.location}</div>
                <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text3)' }}>
                    <Calendar size={12} />
                    Applied {new Date(job.appliedAt).toLocaleDateString('en-IN')}
                  </span>
                  {job.ctc && <span style={{ fontSize: 12, color: 'var(--green)' }}>{job.ctc}</span>}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                <span className={`badge ${statusColors[job.status] || 'badge-primary'}`}>
                  {job.status}
                </span>
                {job.aiScore !== undefined && job.aiScore !== null && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <TrendingUp size={13} color={getScoreColor(job.aiScore)} />
                    <span style={{ fontSize: 13, fontWeight: 700, color: getScoreColor(job.aiScore) }}>
                      AI Score: {job.aiScore}%
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
