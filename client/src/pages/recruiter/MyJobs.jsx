import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { PlusCircle, Zap, Users, MapPin, Calendar, Briefcase } from 'lucide-react';

export default function MyJobs() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/jobs/my-jobs')
      .then(({ data }) => { setJobs(data.jobs || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-wrap"><div className="loading-spinner" /></div>;

  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">My Job Postings</h1>
          <p className="page-subtitle">{jobs.length} jobs posted</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/recruiter/post-job')}>
          <PlusCircle size={16} /> Post New Job
        </button>
      </div>

      {jobs.length === 0 ? (
        <div className="empty-state">
          <Briefcase size={48} />
          <h3>No jobs posted yet</h3>
          <p>Post your first job to start receiving applications</p>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/recruiter/post-job')}>
            Post a Job
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {jobs.map(job => {
            const shortlisted = job.applications?.filter(a => a.status === 'Shortlisted').length || 0;
            const total = job.applications?.length || 0;
            return (
              <div key={job._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                    <h3 style={{ fontSize: 17, fontWeight: 700 }}>{job.title}</h3>
                    <span className={`badge ${job.jobType === 'Internship' ? 'badge-warning' : 'badge-primary'}`}>{job.jobType}</span>
                    <span className={`badge ${job.isActive ? 'badge-success' : 'badge-danger'}`}>{job.isActive ? 'Active' : 'Closed'}</span>
                    {job.isShortlistingDone && <span className="badge badge-info">AI Done ✓</span>}
                  </div>
                  <div style={{ display: 'flex', gap: 16 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: 'var(--text2)' }}>
                      <MapPin size={12} />{job.location}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: 'var(--text2)' }}>
                      <Users size={12} />{total} applications
                    </span>
                    {shortlisted > 0 && (
                      <span style={{ fontSize: 13, color: 'var(--green)', fontWeight: 600 }}>
                        {shortlisted} shortlisted
                      </span>
                    )}
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: 'var(--text3)' }}>
                      <Calendar size={12} />
                      Deadline: {new Date(job.applicationDeadline).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/recruiter/shortlist/${job._id}`)}>
                    <Users size={14} /> Applications
                  </button>
                  <button className="btn btn-primary btn-sm" onClick={() => navigate(`/recruiter/shortlist/${job._id}`)}>
                    <Zap size={14} /> AI Shortlist
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
