import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { UserPlus, GraduationCap } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate     = useNavigate();
  const [form, setForm]       = useState({ name: '', email: '', password: '', role: 'student', college: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const user = await register(form);
      toast.success('Account created! Welcome to CampusHire 🎉');
      if (user.role === 'student')        navigate('/student/profile');
      else if (user.role === 'recruiter') navigate('/recruiter/dashboard');
      else                                navigate('/admin/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 8 }}>
            <GraduationCap size={32} color="var(--accent2)" />
            <h1>CampusHire</h1>
          </div>
          <p>Create your account</p>
        </div>

        <div className="card">
          <h2 style={{ marginBottom: 22, fontSize: 21 }}>Get Started</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" placeholder="Rahul Sharma" value={form.name}
                onChange={e => f('name', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-input" type="email" placeholder="you@college.edu" value={form.email}
                onChange={e => f('email', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder="Min 6 characters" value={form.password}
                onChange={e => f('password', e.target.value)} required minLength={6} />
            </div>
            <div className="form-group">
              <label className="form-label">I am registering as</label>
              <select className="form-select" value={form.role} onChange={e => f('role', e.target.value)}>
                <option value="student">Student</option>
                <option value="recruiter">Recruiter / Company</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">{form.role === 'recruiter' ? 'Company Name' : 'College Name'}</label>
              <input className="form-input"
                placeholder={form.role === 'recruiter' ? 'TCS, Infosys, Google…' : 'IIT Delhi, NIT Surat…'}
                value={form.college} onChange={e => f('college', e.target.value)} />
            </div>
            <button className="btn btn-primary btn-full btn-lg" type="submit" disabled={loading}>
              <UserPlus size={17} />{loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>
          <div style={{ textAlign: 'center', marginTop: 18, color: 'var(--text2)', fontSize: 14 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent2)', fontWeight: 600 }}>Sign In</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
