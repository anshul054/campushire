import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { Send, Plus, X } from 'lucide-react';

function TagInput({ tags = [], onChange, placeholder }) {
  const [input, setInput] = useState('');
  const addTag = () => {
    const v = input.trim();
    if (v && !tags.includes(v)) onChange([...tags, v]);
    setInput('');
  };
  return (
    <div>
      <div className="chip-input-wrap">
        <input className="form-input" value={input} placeholder={placeholder}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }} />
        <button type="button" className="btn btn-secondary btn-sm" onClick={addTag}><Plus size={14} /></button>
      </div>
      <div className="tags-container">
        {tags.map(tag => (
          <span key={tag} className="tag">
            {tag}
            <button type="button" onClick={() => onChange(tags.filter(t => t !== tag))}><X size={10} /></button>
          </span>
        ))}
      </div>
    </div>
  );
}

const initialForm = {
  companyName: '', title: '', description: '', jobType: 'Full-time',
  location: '', isRemote: false, ctc: '', stipend: '',
  requiredSkills: [], requiredCGPA: 0, maxBacklogs: 0,
  allowedBranches: [], allowedDegrees: [], graduationYears: [],
  eligibilityCriteria: '', applicationDeadline: '', driveDate: '',
  shortlistingThreshold: 60
};

export default function PostJob() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);

  const f = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        requiredSkills: JSON.stringify(form.requiredSkills),
        allowedBranches: JSON.stringify(form.allowedBranches),
        allowedDegrees: JSON.stringify(form.allowedDegrees),
        graduationYears: JSON.stringify(form.graduationYears),
      };
      const fd = new FormData();
      Object.entries(payload).forEach(([k, v]) => fd.append(k, v));
      await api.post('/jobs', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Job posted successfully!');
      navigate('/recruiter/my-jobs');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Post a New Job</h1>
        <p className="page-subtitle">Fill in the details to attract the right candidates</p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Company & Job Info */}
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginBottom: 20, fontSize: 16, color: 'var(--accent2)' }}>Company & Job Details</h3>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Company Name *</label>
              <input className="form-input" placeholder="TCS, Infosys, Google..." value={form.companyName} onChange={e => f('companyName', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Job Title *</label>
              <input className="form-input" placeholder="Software Engineer, Data Analyst..." value={form.title} onChange={e => f('title', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Job Type *</label>
              <select className="form-select" value={form.jobType} onChange={e => f('jobType', e.target.value)}>
                <option>Full-time</option>
                <option>Internship</option>
                <option>Part-time</option>
                <option>Contract</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Location *</label>
              <input className="form-input" placeholder="Mumbai, Delhi, Bangalore..." value={form.location} onChange={e => f('location', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">CTC / Package</label>
              <input className="form-input" placeholder="12 LPA, 8-10 LPA..." value={form.ctc} onChange={e => f('ctc', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Stipend (for internships)</label>
              <input className="form-input" placeholder="25000/month" value={form.stipend} onChange={e => f('stipend', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Job Description *</label>
            <textarea className="form-textarea" style={{ minHeight: 150 }} placeholder="Describe the role, responsibilities, what the candidate will be doing..."
              value={form.description} onChange={e => f('description', e.target.value)} required />
          </div>
          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input type="checkbox" checked={form.isRemote} onChange={e => f('isRemote', e.target.checked)} />
              <span style={{ fontSize: 14, color: 'var(--text2)' }}>Remote work available</span>
            </label>
          </div>
        </div>

        {/* Eligibility */}
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginBottom: 20, fontSize: 16, color: 'var(--accent2)' }}>Eligibility Requirements</h3>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Minimum CGPA</label>
              <input className="form-input" type="number" step="0.1" min="0" max="10" placeholder="7.0" value={form.requiredCGPA} onChange={e => f('requiredCGPA', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Maximum Backlogs Allowed</label>
              <input className="form-input" type="number" min="0" placeholder="0" value={form.maxBacklogs} onChange={e => f('maxBacklogs', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Allowed Branches</label>
            <TagInput tags={form.allowedBranches} onChange={v => f('allowedBranches', v)} placeholder="CSE, IT, ECE... (Enter to add, leave empty for all)" />
          </div>
          <div className="form-group">
            <label className="form-label">Allowed Degrees</label>
            <TagInput tags={form.allowedDegrees} onChange={v => f('allowedDegrees', v)} placeholder="B.Tech, MCA... (leave empty for all)" />
          </div>
          <div className="form-group">
            <label className="form-label">Graduation Years</label>
            <TagInput tags={form.graduationYears.map(String)} onChange={v => f('graduationYears', v.map(Number))} placeholder="2025, 2026..." />
          </div>
          <div className="form-group">
            <label className="form-label">Additional Eligibility Criteria</label>
            <textarea className="form-textarea" placeholder="Any other specific requirements..." value={form.eligibilityCriteria} onChange={e => f('eligibilityCriteria', e.target.value)} />
          </div>
        </div>

        {/* Skills & Dates */}
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginBottom: 20, fontSize: 16, color: 'var(--accent2)' }}>Skills & Schedule</h3>
          <div className="form-group">
            <label className="form-label">Required Skills</label>
            <TagInput tags={form.requiredSkills} onChange={v => f('requiredSkills', v)} placeholder="Python, React, SQL, Java..." />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Application Deadline *</label>
              <input className="form-input" type="date" value={form.applicationDeadline} onChange={e => f('applicationDeadline', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Drive / Interview Date</label>
              <input className="form-input" type="date" value={form.driveDate} onChange={e => f('driveDate', e.target.value)} />
            </div>
          </div>
        </div>

        {/* AI Settings */}
        <div className="card" style={{ marginBottom: 24, borderColor: 'rgba(108,99,255,0.3)' }}>
          <h3 style={{ marginBottom: 8, fontSize: 16, color: 'var(--accent2)' }}>⚡ AI Shortlisting Settings</h3>
          <p style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 16 }}>
            AI will auto-score all applicants. Set the minimum score threshold for shortlisting.
          </p>
          <div className="form-group" style={{ maxWidth: 300 }}>
            <label className="form-label">Shortlisting Threshold: <strong style={{ color: 'var(--accent2)' }}>{form.shortlistingThreshold}%</strong></label>
            <input type="range" min="30" max="90" value={form.shortlistingThreshold}
              onChange={e => f('shortlistingThreshold', parseInt(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent)', marginTop: 8 }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>
              <span>30% (Lenient)</span>
              <span>90% (Strict)</span>
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
          <Send size={18} /> {loading ? 'Posting...' : 'Post Job'}
        </button>
      </form>
    </div>
  );
}
