import React, { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { Save, Upload, Plus, X, FileText } from 'lucide-react';
import { useDropzone } from 'react-dropzone';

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

export default function StudentProfile() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [form, setForm] = useState({
    phone: '', dateOfBirth: '', gender: '', address: '',
    college: '', department: '', degree: '', graduationYear: '', cgpa: '', backlogs: 0,
    skills: [], linkedIn: '', github: '', portfolio: '',
    internships: [], projects: [], certifications: []
  });

  useEffect(() => {
    api.get('/students/profile').then(({ data }) => {
      if (data.student) {
        const s = data.student;
        setForm({
          phone: s.phone || '', dateOfBirth: s.dateOfBirth?.split('T')[0] || '',
          gender: s.gender || '', address: s.address || '',
          college: s.college || '', department: s.department || '',
          degree: s.degree || '', graduationYear: s.graduationYear || '',
          cgpa: s.cgpa || '', backlogs: s.backlogs || 0,
          skills: s.skills || [], linkedIn: s.linkedIn || '',
          github: s.github || '', portfolio: s.portfolio || '',
          internships: s.internships || [], projects: s.projects || [],
          certifications: s.certifications || []
        });
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const onResumeDrop = useCallback(files => { if (files[0]) setResumeFile(files[0]); }, []);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop: onResumeDrop, accept: { 'application/pdf': ['.pdf'] }, maxFiles: 1 });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (Array.isArray(v)) fd.append(k, JSON.stringify(v));
        else if (v !== '') fd.append(k, v);
      });
      if (resumeFile) fd.append('resume', resumeFile);
      if (photoFile) fd.append('profilePhoto', photoFile);
      await api.put('/students/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Profile saved successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const f = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const addInternship = () => setForm(p => ({ ...p, internships: [...p.internships, { company: '', role: '', duration: '', description: '' }] }));
  const updateInternship = (i, key, val) => setForm(p => { const arr = [...p.internships]; arr[i] = { ...arr[i], [key]: val }; return { ...p, internships: arr }; });
  const removeInternship = (i) => setForm(p => ({ ...p, internships: p.internships.filter((_, idx) => idx !== i) }));

  const addProject = () => setForm(p => ({ ...p, projects: [...p.projects, { title: '', description: '', techStack: [], link: '' }] }));
  const updateProject = (i, key, val) => setForm(p => { const arr = [...p.projects]; arr[i] = { ...arr[i], [key]: val }; return { ...p, projects: arr }; });
  const removeProject = (i) => setForm(p => ({ ...p, projects: p.projects.filter((_, idx) => idx !== i) }));

  if (loading) return <div className="loading-wrap"><div className="loading-spinner" /></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Complete your profile to improve AI shortlisting scores</p>
      </div>
      <form onSubmit={handleSubmit}>
        {/* Personal Info */}
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginBottom: 20, fontSize: 16, color: 'var(--accent2)' }}>Personal Information</h3>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input className="form-input" placeholder="+91 9876543210" value={form.phone} onChange={e => f('phone', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Date of Birth</label>
              <input className="form-input" type="date" value={form.dateOfBirth} onChange={e => f('dateOfBirth', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Gender</label>
              <select className="form-select" value={form.gender} onChange={e => f('gender', e.target.value)}>
                <option value="">Select</option>
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Address</label>
              <input className="form-input" placeholder="City, State" value={form.address} onChange={e => f('address', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Academic Info */}
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginBottom: 20, fontSize: 16, color: 'var(--accent2)' }}>Academic Information</h3>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">College Name *</label>
              <input className="form-input" placeholder="IIT Delhi" value={form.college} onChange={e => f('college', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Department / Branch *</label>
              <input className="form-input" placeholder="Computer Science" value={form.department} onChange={e => f('department', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Degree *</label>
              <select className="form-select" value={form.degree} onChange={e => f('degree', e.target.value)} required>
                <option value="">Select Degree</option>
                <option>B.Tech</option><option>B.E.</option><option>MCA</option>
                <option>MBA</option><option>M.Tech</option><option>BCA</option><option>B.Sc</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Graduation Year *</label>
              <input className="form-input" type="number" placeholder="2025" value={form.graduationYear} onChange={e => f('graduationYear', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">CGPA (out of 10)</label>
              <input className="form-input" type="number" step="0.01" min="0" max="10" placeholder="8.5" value={form.cgpa} onChange={e => f('cgpa', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Active Backlogs</label>
              <input className="form-input" type="number" min="0" placeholder="0" value={form.backlogs} onChange={e => f('backlogs', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Resume Upload */}
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginBottom: 20, fontSize: 16, color: 'var(--accent2)' }}>Resume Upload</h3>
          <div {...getRootProps()} style={{
            border: `2px dashed ${isDragActive ? 'var(--accent)' : 'var(--border2)'}`,
            borderRadius: 10, padding: 40, textAlign: 'center', cursor: 'pointer',
            background: isDragActive ? 'rgba(108,99,255,0.05)' : 'var(--bg3)', transition: 'all 0.2s'
          }}>
            <input {...getInputProps()} />
            <FileText size={32} style={{ margin: '0 auto 12px', color: resumeFile ? 'var(--green)' : 'var(--text3)', display: 'block' }} />
            {resumeFile ? (
              <div><p style={{ color: 'var(--green)', fontWeight: 600 }}>{resumeFile.name}</p><p style={{ color: 'var(--text3)', fontSize: 13, marginTop: 4 }}>PDF ready to upload</p></div>
            ) : (
              <div><p style={{ color: 'var(--text2)' }}>Drag & drop your resume PDF here</p><p style={{ color: 'var(--text3)', fontSize: 13, marginTop: 4 }}>or click to select (PDF only, max 5MB)</p></div>
            )}
          </div>
          <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: 8 }}>⚡ AI will extract and analyze your resume text for shortlisting</p>
        </div>

        {/* Skills */}
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginBottom: 20, fontSize: 16, color: 'var(--accent2)' }}>Skills</h3>
          <TagInput tags={form.skills} onChange={v => f('skills', v)} placeholder="Add skill (e.g., Python, React)" />
        </div>

        {/* Internships */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontSize: 16, color: 'var(--accent2)' }}>Internships</h3>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addInternship}><Plus size={14} /> Add</button>
          </div>
          {form.internships.map((intern, i) => (
            <div key={i} style={{ padding: 16, background: 'var(--bg3)', borderRadius: 10, marginBottom: 12, position: 'relative' }}>
              <button type="button" onClick={() => removeInternship(i)}
                style={{ position: 'absolute', right: 12, top: 12, background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer' }}><X size={16} /></button>
              <div className="grid-2">
                <div className="form-group"><label className="form-label">Company</label>
                  <input className="form-input" value={intern.company} onChange={e => updateInternship(i, 'company', e.target.value)} placeholder="Google" /></div>
                <div className="form-group"><label className="form-label">Role</label>
                  <input className="form-input" value={intern.role} onChange={e => updateInternship(i, 'role', e.target.value)} placeholder="SWE Intern" /></div>
                <div className="form-group"><label className="form-label">Duration</label>
                  <input className="form-input" value={intern.duration} onChange={e => updateInternship(i, 'duration', e.target.value)} placeholder="May 2024 - Jul 2024" /></div>
              </div>
              <div className="form-group"><label className="form-label">Description</label>
                <textarea className="form-textarea" value={intern.description} onChange={e => updateInternship(i, 'description', e.target.value)} placeholder="What did you work on?" style={{ minHeight: 70 }} /></div>
            </div>
          ))}
        </div>

        {/* Projects */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontSize: 16, color: 'var(--accent2)' }}>Projects</h3>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addProject}><Plus size={14} /> Add</button>
          </div>
          {form.projects.map((proj, i) => (
            <div key={i} style={{ padding: 16, background: 'var(--bg3)', borderRadius: 10, marginBottom: 12, position: 'relative' }}>
              <button type="button" onClick={() => removeProject(i)}
                style={{ position: 'absolute', right: 12, top: 12, background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer' }}><X size={16} /></button>
              <div className="grid-2">
                <div className="form-group"><label className="form-label">Project Title</label>
                  <input className="form-input" value={proj.title} onChange={e => updateProject(i, 'title', e.target.value)} placeholder="E-commerce App" /></div>
                <div className="form-group"><label className="form-label">GitHub / Live Link</label>
                  <input className="form-input" value={proj.link} onChange={e => updateProject(i, 'link', e.target.value)} placeholder="https://github.com/..." /></div>
              </div>
              <div className="form-group"><label className="form-label">Tech Stack</label>
                <TagInput tags={proj.techStack || []} onChange={v => updateProject(i, 'techStack', v)} placeholder="React, Node, MongoDB..." /></div>
              <div className="form-group"><label className="form-label">Description</label>
                <textarea className="form-textarea" value={proj.description} onChange={e => updateProject(i, 'description', e.target.value)} placeholder="Project description..." style={{ minHeight: 70 }} /></div>
            </div>
          ))}
        </div>

        {/* Social Links */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ marginBottom: 20, fontSize: 16, color: 'var(--accent2)' }}>Social Links</h3>
          <div className="grid-3">
            <div className="form-group"><label className="form-label">LinkedIn</label>
              <input className="form-input" placeholder="https://linkedin.com/in/..." value={form.linkedIn} onChange={e => f('linkedIn', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">GitHub</label>
              <input className="form-input" placeholder="https://github.com/..." value={form.github} onChange={e => f('github', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Portfolio</label>
              <input className="form-input" placeholder="https://yoursite.com" value={form.portfolio} onChange={e => f('portfolio', e.target.value)} /></div>
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
          <Save size={18} /> {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
