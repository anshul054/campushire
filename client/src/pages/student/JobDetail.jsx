import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { ArrowLeft, MapPin, Briefcase, Calendar, DollarSign, CheckCircle, Send } from 'lucide-react';

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    api.get(`/jobs/${id}`).then(({ data }) => {
      setJob(data.job);
      setLoading(false);
    }).catch(() => { toast.error('Job not found'); navigate('/student/jobs'); });
  }, [id]);

  const handleApply = async () => {
    setApplying(true);
    try {
      await api.post(`/jobs/${id}/apply`);
      toast.success('Applied successfully! 🎉');
      setApplied(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Apply failed');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div className="loading-wrap"><div className="loading-spinner" /></div>;
  if (!job) return null;

  const isDeadlinePassed = new Date() > new Date(job.applicationDeadline);

  return (
    <div className="fade-in">
      <button className="btn btn-secondary btn-sm" style={{ marginBottom: 24 }} onClick={() => navigate('/student/jobs')}>
        <ArrowLeft size={16} /> Back to Jobs
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'start' }}>
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 4 }}>{job.companyName}</div>
                <h1 style={{ fontSize: 26, fontWeight: 800 }}>{job.title}</h1>
              </div>
              <span className={`badge ${job.jobType === 'Internship' ? 'badge-warning' : 'badge-primary'}`} style={{ fontSize: 13, padding: '6px 14px' }}>
                {job.jobType}
              </span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 16 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text2)', fontSize: 14 }}><MapPin size={14} />{job.location}{job.isRemote && ' (Remote OK)'}</span>
              {job.ctc && <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--green)', fontSize: 14 }}><DollarSign size={14} />{job.ctc}</span>}
              {job.stipend && <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--green)', fontSize: 14 }}><DollarSign size={14} />{job.stipend}/month</span>}
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: isDeadlinePassed ? 'var(--red)' : 'var(--text2)', fontSize: 14 }}>
                <Calendar size={14} />Deadline: {new Date(job.applicationDeadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ marginBottom: 16, color: 'var(--accent2)' }}>Job Description</h3>
            <p style={{ color: 'var(--text2)', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{job.description}</p>
          </div>

          {job.eligibilityCriteria && (
            <div className="card" style={{ marginBottom: 20 }}>
              <h3 style={{ marginBottom: 16, color: 'var(--accent2)' }}>Eligibility Criteria</h3>
              <p style={{ color: 'var(--text2)', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{job.eligibilityCriteria}</p>
            </div>
          )}

          {job.requiredSkills?.length > 0 && (
            <div className="card">
              <h3 style={{ marginBottom: 16, color: 'var(--accent2)' }}>Required Skills</h3>
              <div className="tags-container">
                {job.requiredSkills.map(s => <span key={s} className="tag" style={{ fontSize: 13 }}>{s}</span>)}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={{ position: 'sticky', top: 24 }}>
          <div className="card card-accent" style={{ marginBottom: 16 }}>
            <h3 style={{ marginBottom: 16, fontSize: 15 }}>Apply Now</h3>
            {applied ? (
              <div style={{ textAlign: 'center', padding: '16px 0' }}>
                <CheckCircle size={40} color="var(--green)" style={{ display: 'block', margin: '0 auto 12px' }} />
                <p style={{ color: 'var(--green)', fontWeight: 600 }}>Application Submitted!</p>
                <p style={{ color: 'var(--text2)', fontSize: 13, marginTop: 4 }}>AI shortlisting will notify you soon</p>
              </div>
            ) : (
              <button className="btn btn-primary btn-full" onClick={handleApply}
                disabled={applying || isDeadlinePassed}>
                <Send size={16} />
                {applying ? 'Submitting...' : isDeadlinePassed ? 'Deadline Passed' : 'Apply for this Job'}
              </button>
            )}
          </div>

          <div className="card">
            <h3 style={{ marginBottom: 16, fontSize: 15 }}>Eligibility Summary</h3>
            {[
              { label: 'Min CGPA', value: job.requiredCGPA > 0 ? job.requiredCGPA : 'No cutoff' },
              { label: 'Max Backlogs', value: job.maxBacklogs !== undefined ? job.maxBacklogs : 'Not specified' },
              { label: 'Branches', value: job.allowedBranches?.length > 0 ? job.allowedBranches.join(', ') : 'All branches' },
              { label: 'Degrees', value: job.allowedDegrees?.length > 0 ? job.allowedDegrees.join(', ') : 'All degrees' },
              { label: 'Grad Year', value: job.graduationYears?.length > 0 ? job.graduationYears.join(', ') : 'All years' },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: 13, color: 'var(--text2)' }}>{label}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', textAlign: 'right', maxWidth: '55%' }}>{value}</span>
              </div>
            ))}
            {job.driveDate && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                <span style={{ fontSize: 13, color: 'var(--text2)' }}>Drive Date</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--yellow)' }}>
                  {new Date(job.driveDate).toLocaleDateString('en-IN')}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
