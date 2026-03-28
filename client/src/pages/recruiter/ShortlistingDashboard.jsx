import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import {
  Zap, Users, CheckCircle, XCircle, ArrowLeft,
  ChevronDown, ChevronUp, TrendingUp, Award, AlertTriangle
} from 'lucide-react';

/* ── Score circle ─────────────────────────────────────── */
function ScoreCircle({ score, size = 72 }) {
  const color = score >= 75 ? 'var(--green)' : score >= 50 ? 'var(--yellow)' : 'var(--red)';
  return (
    <div className="score-circle"
      style={{ width: size, height: size, fontSize: size * 0.28, borderColor: color, color }}>
      {score}
    </div>
  );
}

/* ── Mini bar ─────────────────────────────────────────── */
function Bar({ label, val, max }) {
  const pct   = Math.round((val / max) * 100);
  const color = pct >= 70 ? 'var(--green)' : pct >= 40 ? 'var(--yellow)' : 'var(--red)';
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
        <span style={{ color: 'var(--text2)' }}>{label}</span>
        <span style={{ color, fontWeight: 700 }}>{val}/{max}</span>
      </div>
      <div className="score-bar">
        <div className="score-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

/* ── Student result card ──────────────────────────────── */
function ResultCard({ item, isShortlisted }) {
  const [open, setOpen] = useState(false);
  const a     = item.analysis;
  const color = isShortlisted ? 'var(--green)' : 'var(--red)';

  return (
    <div className="card" style={{ marginBottom: 12, borderLeft: `3px solid ${color}` }}>
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, cursor: 'pointer' }} onClick={() => setOpen(o => !o)}>
        <ScoreCircle score={item.aiScore} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
            <h3 style={{ fontSize: 15, fontWeight: 700 }}>{item.student?.name || 'Unknown'}</h3>
            <span className={`badge ${isShortlisted ? 'badge-success' : 'badge-danger'}`}>
              {isShortlisted ? '✓ Shortlisted' : '✗ Rejected'}
            </span>
            {a?.hard_fail && <span className="badge badge-danger">Hard Fail</span>}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text2)' }}>
            {item.student?.email} · {item.student?.college}
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 5, flexWrap: 'wrap' }}>
            {item.student?.cgpa && (
              <span style={{ fontSize: 12, color: 'var(--text3)' }}>
                CGPA: <strong style={{ color: 'var(--text)' }}>{item.student.cgpa}</strong>
              </span>
            )}
            {item.student?.department && (
              <span style={{ fontSize: 12, color: 'var(--text3)' }}>{item.student.department}</span>
            )}
            {(item.student?.skills || []).slice(0, 3).map(s => (
              <span key={s} className="tag" style={{ fontSize: 11 }}>{s}</span>
            ))}
          </div>
        </div>
        <div style={{ color: 'var(--text3)', flexShrink: 0 }}>
          {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </div>

      {/* Expanded analysis */}
      {open && a && (
        <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
          <div className="grid-2" style={{ gap: 20 }}>
            <div>
              <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 12 }}>Score Breakdown</p>
              {a.breakdown && (
                <>
                  <Bar label="Skills Match"       val={a.breakdown.skills_match      || 0} max={30} />
                  <Bar label="Academic Eligibility" val={a.breakdown.academic_match    || 0} max={25} />
                  <Bar label="Experience"           val={a.breakdown.experience        || 0} max={25} />
                  <Bar label="Overall Profile"      val={a.breakdown.overall_profile   || 0} max={20} />
                </>
              )}
            </div>
            <div>
              {(a.strengths || []).length > 0 && (
                <div style={{ marginBottom: 14 }}>
                  <p style={{ fontSize: 12, color: 'var(--green)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5, marginBottom: 8 }}>
                    <CheckCircle size={13} /> Strengths
                  </p>
                  {a.strengths.map((s, i) => (
                    <p key={i} style={{ fontSize: 13, color: 'var(--text2)', padding: '3px 0' }}>• {s}</p>
                  ))}
                </div>
              )}
              {(a.gaps || []).length > 0 && (
                <div>
                  <p style={{ fontSize: 12, color: 'var(--red)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5, marginBottom: 8 }}>
                    <AlertTriangle size={13} /> Gaps
                  </p>
                  {a.gaps.map((g, i) => (
                    <p key={i} style={{ fontSize: 13, color: 'var(--text2)', padding: '3px 0' }}>• {g}</p>
                  ))}
                </div>
              )}
            </div>
          </div>
          {a.recommendation && (
            <div style={{ marginTop: 14, padding: '12px 16px', background: 'var(--bg3)', borderRadius: 8 }}>
              <p style={{ fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 5, fontWeight: 700 }}>AI Recommendation</p>
              <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.7 }}>{a.recommendation}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── Main page ────────────────────────────────────────── */
export default function ShortlistingDashboard() {
  const { jobId }   = useParams();
  const navigate    = useNavigate();
  const [job,       setJob]       = useState(null);
  const [results,   setResults]   = useState(null);
  const [apps,      setApps]      = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [running,   setRunning]   = useState(false);
  const [threshold, setThreshold] = useState(60);
  const [tab,       setTab]       = useState('shortlisted');

  const loadData = async () => {
    try {
      const [jobRes, aiRes] = await Promise.all([
        api.get(`/jobs/${jobId}/applications`),
        api.get(`/ai/shortlist/${jobId}`).catch(() => ({ data: { shortlisted: [], rejected: [], summary: null } }))
      ]);
      const j = jobRes.data.job;
      setJob(j);
      setThreshold(j?.shortlistingThreshold || 60);
      setApps(j?.applications || []);
      if (aiRes.data.summary) setResults(aiRes.data);
    } catch (err) {
      toast.error('Could not load job data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [jobId]);

  const runAI = async () => {
    if (apps.length === 0) { toast.error('No applications to shortlist!'); return; }
    setRunning(true);
    const toastId = toast.loading(`🤖 AI analyzing ${apps.length} candidates…`);
    try {
      const { data } = await api.post('/ai/shortlist', { jobId, threshold });
      toast.dismiss(toastId);
      toast.success(`Done! ${data.summary.shortlisted} shortlisted from ${data.summary.total} applicants`);
      await loadData();
    } catch (err) {
      toast.dismiss(toastId);
      toast.error(err.response?.data?.message || 'AI shortlisting failed');
    } finally {
      setRunning(false);
    }
  };

  if (loading) return <div className="loading-wrap"><div className="loading-spinner" /></div>;

  const list = results ? (tab === 'shortlisted' ? results.shortlisted : results.rejected) : [];

  return (
    <div className="fade-in">
      <button className="btn btn-secondary btn-sm" style={{ marginBottom: 24 }} onClick={() => navigate('/recruiter/my-jobs')}>
        <ArrowLeft size={15} /> Back to My Jobs
      </button>

      {/* Job header card */}
      <div className="card card-accent" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 20 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>{job?.title}</h1>
            <p style={{ color: 'var(--text2)', fontSize: 14 }}>{job?.companyName} · {job?.location}</p>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              <span className="badge badge-primary">{apps.length} Applicants</span>
              {results && <span className="badge badge-success">{results.summary?.shortlisted} Shortlisted</span>}
              {results && <span className="badge badge-danger">{results.summary?.rejected} Rejected</span>}
              {job?.isShortlistingDone && <span className="badge badge-info">✓ AI Complete</span>}
            </div>
          </div>

          {/* AI controls */}
          <div style={{ textAlign: 'right' }}>
            <div style={{ marginBottom: 12 }}>
              <p style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 6 }}>
                Threshold: <strong style={{ color: 'var(--accent2)' }}>{threshold}%</strong>
              </p>
              <input type="range" min={30} max={90} value={threshold}
                onChange={e => setThreshold(+e.target.value)} disabled={running}
                style={{ width: 200, accentColor: 'var(--accent)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text3)', marginTop: 2 }}>
                <span>30% Lenient</span><span>90% Strict</span>
              </div>
            </div>
            <button className="btn btn-primary" onClick={runAI} disabled={running || apps.length === 0}>
              <Zap size={15} className={running ? 'spin' : ''} />
              {running ? 'AI Analyzing…' : job?.isShortlistingDone ? '🔁 Re-run AI Shortlisting' : '⚡ Run AI Shortlisting'}
            </button>
            {apps.length === 0 && <p style={{ fontSize: 11, color: 'var(--text3)', marginTop: 6 }}>No applications yet</p>}
          </div>
        </div>
      </div>

      {/* Summary stats */}
      {results && (
        <div className="stats-grid" style={{ marginBottom: 24 }}>
          {[
            { label: 'Total Analyzed', value: results.summary.total,       color: 'var(--accent2)', Icon: Users },
            { label: 'Shortlisted',    value: results.summary.shortlisted,  color: 'var(--green)',   Icon: CheckCircle },
            { label: 'Rejected',       value: results.summary.rejected,     color: 'var(--red)',     Icon: XCircle },
            { label: 'Threshold Used', value: `${results.summary.threshold}%`, color: 'var(--yellow)', Icon: TrendingUp },
          ].map(({ label, value, color, Icon }, i) => (
            <div key={i} className="stat-card">
              <Icon size={20} color={color} />
              <div className="stat-value" style={{ color, fontSize: 28 }}>{value}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Raw applications (before AI run) */}
      {!results && apps.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: 6, fontSize: 16 }}>
            <Users size={16} style={{ display: 'inline', marginRight: 8, verticalAlign: 'middle' }} />
            All Applications ({apps.length})
          </h3>
          <p style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 18 }}>
            Click <strong style={{ color: 'var(--accent2)' }}>"Run AI Shortlisting"</strong> above to auto-score and rank all candidates.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {apps.map((app, i) => (
              <div key={i} style={{ padding: '12px 16px', background: 'var(--bg3)', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--surface2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: 'var(--accent2)', flexShrink: 0 }}>
                  {(app.student?.user?.name || '?').charAt(0).toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{app.student?.user?.name || 'Unknown'}</div>
                  <div style={{ fontSize: 12, color: 'var(--text2)' }}>
                    {app.student?.college} · {app.student?.department}
                    {app.student?.cgpa ? ` · CGPA ${app.student.cgpa}` : ''}
                  </div>
                </div>
                <span className="badge badge-primary">{app.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Results */}
      {results && (
        <>
          <div className="tabs">
            <button className={`tab-btn ${tab === 'shortlisted' ? 'active' : ''}`} onClick={() => setTab('shortlisted')}>
              ✅ Shortlisted ({results.shortlisted.length})
            </button>
            <button className={`tab-btn ${tab === 'rejected' ? 'active' : ''}`} onClick={() => setTab('rejected')}>
              ❌ Rejected ({results.rejected.length})
            </button>
          </div>

          {list.length === 0 ? (
            <div className="empty-state">
              <Award size={44} /><h3>No {tab} candidates</h3>
              <p>Try lowering the threshold and re-running</p>
            </div>
          ) : (
            <>
              <p style={{ color: 'var(--text3)', fontSize: 13, marginBottom: 14 }}>
                Click any row to expand full AI analysis — score breakdown, strengths, gaps & recommendation
              </p>
              {list.map((item, i) => (
                <ResultCard key={item.applicationId || i} item={item} isShortlisted={tab === 'shortlisted'} />
              ))}
            </>
          )}
        </>
      )}

      {apps.length === 0 && !loading && (
        <div className="empty-state">
          <Users size={48} /><h3>No applications yet</h3>
          <p>Students haven't applied to this job yet</p>
        </div>
      )}
    </div>
  );
}
