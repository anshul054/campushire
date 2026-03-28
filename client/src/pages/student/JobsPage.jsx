import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { Search, MapPin, Briefcase, Calendar, DollarSign } from 'lucide-react';

export default function JobsPage() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [jobType, setJobType] = useState('');

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (jobType) params.jobType = jobType;
      const { data } = await api.get('/jobs', { params });
      setJobs(data.jobs || []);
    } catch (e) { setJobs([]); }
    setLoading(false);
  };

  useEffect(() => { fetchJobs(); }, []);

  const handleSearch = (e) => { e.preventDefault(); fetchJobs(); };

  const getDaysLeft = (deadline) => {
    const diff = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
    if (diff < 0) return <span style={{ color: 'var(--red)', fontSize: 12 }}>Closed</span>;
    if (diff === 0) return <span style={{ color: 'var(--yellow)', fontSize: 12 }}>Last day!</span>;
    return <span style={{ color: 'var(--text3)', fontSize: 12 }}>{diff} days left</span>;
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Browse Jobs</h1>
        <p className="page-subtitle">{jobs.length} opportunities available</p>
      </div>

      <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12, marginBottom: 28 }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)' }} />
          <input className="form-input" style={{ paddingLeft: 40 }} placeholder="Search jobs, companies..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: 160 }} value={jobType} onChange={e => setJobType(e.target.value)}>
          <option value="">All Types</option>
          <option>Full-time</option><option>Internship</option><option>Part-time</option>
        </select>
        <button className="btn btn-primary" type="submit"><Search size={16} /> Search</button>
      </form>

      {loading ? (
        <div className="loading-wrap"><div className="loading-spinner" /></div>
      ) : jobs.length === 0 ? (
        <div className="empty-state">
          <Briefcase size={48} />
          <h3>No jobs found</h3>
          <p>Try different search terms</p>
        </div>
      ) : (
        <div className="jobs-grid">
          {jobs.map(job => (
            <div key={job._id} className="card job-card" onClick={() => navigate(`/student/jobs/${job._id}`)}>
              <div className="job-header">
                <div>
                  <div className="job-company">{job.companyName}</div>
                  <div className="job-title">{job.title}</div>
                </div>
                <span className={`badge ${job.jobType === 'Internship' ? 'badge-warning' : 'badge-primary'}`}>{job.jobType}</span>
              </div>
              <div className="job-meta">
                <span className="job-tag"><MapPin size={12} />{job.location}</span>
                {job.ctc && <span className="job-tag"><DollarSign size={12} />{job.ctc}</span>}
                <span className="job-tag"><Calendar size={12} />{getDaysLeft(job.applicationDeadline)}</span>
              </div>
              {job.requiredSkills?.length > 0 && (
                <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {job.requiredSkills.slice(0, 4).map(skill => (
                    <span key={skill} className="tag" style={{ fontSize: 11 }}>{skill}</span>
                  ))}
                  {job.requiredSkills.length > 4 && <span style={{ fontSize: 11, color: 'var(--text3)' }}>+{job.requiredSkills.length - 4}</span>}
                </div>
              )}
              {job.requiredCGPA > 0 && (
                <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text2)' }}>
                  Min CGPA: <strong style={{ color: 'var(--text)' }}>{job.requiredCGPA}</strong>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
