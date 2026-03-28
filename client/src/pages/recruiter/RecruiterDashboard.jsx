import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { PlusCircle, Briefcase, Users, CheckSquare, ArrowRight } from 'lucide-react';

export default function RecruiterDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalJobs: 0, totalApplications: 0, shortlisted: 0 });
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/recruiters/dashboard'),
      api.get('/jobs/my-jobs')
    ]).then(([s, j]) => {
      setStats(s.data.stats || {});
      setJobs(j.data.jobs?.slice(0, 5) || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-wrap"><div className="loading-spinner" /></div>;

  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Recruiter Dashboard</h1>
          <p className="page-subtitle">Manage your job postings and shortlisting</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/recruiter/post-job')}>
          <PlusCircle size={16} /> Post New Job
        </button>
      </div>

      <div className="stats-grid">
        {[
          { label: 'Jobs Posted', value: stats.totalJobs, icon: <Briefcase size={22} />, color: 'var(--accent2)' },
          { label: 'Total Applications', value: stats.totalApplications, icon: <Users size={22} />, color: 'var(--accent3)' },
          { label: 'Shortlisted', value: stats.shortlisted, icon: <CheckSquare size={22} />, color: 'var(--green)' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div style={{ color: s.color }}>{s.icon}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ fontSize: 16 }}>Recent Job Postings</h3>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/recruiter/my-jobs')}>
            View All <ArrowRight size={14} />
          </button>
        </div>
        {jobs.length === 0 ? (
          <div className="empty-state" style={{ padding: '40px 0' }}>
            <Briefcase size={40} style={{ display: 'block', margin: '0 auto 12px', opacity: 0.3 }} />
            <h3>No jobs posted yet</h3>
            <p style={{ marginTop: 8 }}>
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/recruiter/post-job')}>
                <PlusCircle size={14} /> Post Your First Job
              </button>
            </p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Job Title</th>
                  <th>Type</th>
                  <th>Applications</th>
                  <th>Status</th>
                  <th>Posted</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map(job => (
                  <tr key={job._id}>
                    <td style={{ color: 'var(--text)', fontWeight: 600 }}>{job.title}</td>
                    <td><span className={`badge ${job.jobType === 'Internship' ? 'badge-warning' : 'badge-primary'}`}>{job.jobType}</span></td>
                    <td>{job.applications?.length || 0}</td>
                    <td><span className={`badge ${job.isActive ? 'badge-success' : 'badge-danger'}`}>{job.isActive ? 'Active' : 'Closed'}</span></td>
                    <td>{new Date(job.createdAt).toLocaleDateString('en-IN')}</td>
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/recruiter/shortlist/${job._id}`)}>
                        AI Shortlist
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
