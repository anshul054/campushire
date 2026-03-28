const Anthropic = require('@anthropic-ai/sdk');
const Job       = require('../models/Job');
const Student   = require('../models/Student');

const getClient = () => new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ─── Core scoring function ─────────────────────────────────────────────────
async function scoreOne(student, job) {
  const anthropic = getClient();

  const studentData = {
    name:           student.user?.name || 'Unknown',
    college:        student.college,
    department:     student.department,
    degree:         student.degree,
    graduationYear: student.graduationYear,
    cgpa:           student.cgpa,
    backlogs:       student.backlogs || 0,
    skills:         student.skills || [],
    internships:    (student.internships || []).map(i => `${i.role} at ${i.company} (${i.duration}): ${i.description}`),
    projects:       (student.projects || []).map(p => `${p.title}: ${p.description} [${(p.techStack||[]).join(', ')}]`),
    certifications: (student.certifications || []).map(c => `${c.name} by ${c.issuer}`),
    resumeSnippet:  student.resumeText ? student.resumeText.substring(0, 2500) : ''
  };

  const jobData = {
    title:              job.title,
    description:        job.description.substring(0, 1000),
    requiredSkills:     job.requiredSkills || [],
    requiredCGPA:       job.requiredCGPA || 0,
    allowedBranches:    job.allowedBranches || [],
    allowedDegrees:     job.allowedDegrees || [],
    graduationYears:    job.graduationYears || [],
    maxBacklogs:        job.maxBacklogs ?? 0,
    eligibilityCriteria: job.eligibilityCriteria || ''
  };

  const prompt = `You are a strict campus recruiter AI. Score this student for the job on a 0-100 scale.

JOB:
${JSON.stringify(jobData, null, 2)}

STUDENT:
${JSON.stringify(studentData, null, 2)}

SCORING RULES:
1. Skills Match      → 0-30 pts  (exact + related skills)
2. Academic Match    → 0-25 pts  (CGPA cutoff, backlogs, branch, degree, grad year)
3. Experience        → 0-25 pts  (internships, projects relevance)
4. Overall Profile   → 0-20 pts  (certifications, links, resume quality)

HARD RULES (if violated, cap score at 25 max):
- If student CGPA < requiredCGPA → hard fail
- If student backlogs > maxBacklogs → hard fail
- If allowedBranches not empty AND student branch NOT in list → hard fail
- If allowedDegrees not empty AND student degree NOT in list → hard fail
- If graduationYears not empty AND student year NOT in list → hard fail

Reply ONLY with this exact JSON (no markdown, no extra text):
{
  "score": <0-100>,
  "breakdown": {
    "skills_match": <0-30>,
    "academic_match": <0-25>,
    "experience": <0-25>,
    "overall_profile": <0-20>
  },
  "strengths": ["...", "..."],
  "gaps": ["...", "..."],
  "recommendation": "2-3 sentence summary",
  "hard_fail": false
}`;

  const msg = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 800,
    messages: [{ role: 'user', content: prompt }]
  });

  const raw = msg.content[0].text.trim();
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    const m = raw.match(/\{[\s\S]*\}/);
    parsed = m ? JSON.parse(m[0]) : null;
  }

  if (!parsed) return { score: 0, analysis: JSON.stringify({ breakdown: {}, strengths: [], gaps: ['AI could not analyze'], recommendation: 'Could not analyze.', hard_fail: true }) };

  return {
    score:    Math.min(100, Math.max(0, Math.round(parsed.score || 0))),
    analysis: JSON.stringify({
      breakdown:      parsed.breakdown || {},
      strengths:      parsed.strengths || [],
      gaps:           parsed.gaps || [],
      recommendation: parsed.recommendation || '',
      hard_fail:      parsed.hard_fail || false
    })
  };
}

// ─── Run full shortlisting ─────────────────────────────────────────────────
exports.runShortlisting = async (req, res) => {
  try {
    const { jobId, threshold } = req.body;
    if (!jobId) return res.status(400).json({ success: false, message: 'jobId required' });

    const job = await Job.findById(jobId).populate({
      path: 'applications.student',
      populate: { path: 'user', select: 'name email' }
    });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.recruiter.toString() !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorized' });

    const cutoff = parseInt(threshold) || job.shortlistingThreshold || 60;
    const results = [];

    for (const app of job.applications) {
      if (!app.student) continue;
      try {
        const { score, analysis } = await scoreOne(app.student, job);
        app.aiScore    = score;
        app.aiAnalysis = analysis;
        app.status     = score >= cutoff ? 'Shortlisted' : 'Rejected';
        results.push({
          studentId:   app.student._id,
          studentName: app.student.user?.name || 'Unknown',
          score, status: app.status, analysis
        });
      } catch (e) {
        console.error('Score error for student:', e.message);
      }
    }

    job.isShortlistingDone    = true;
    job.shortlistingThreshold = cutoff;
    await job.save();

    const shortlisted = results.filter(r => r.status === 'Shortlisted');
    const rejected    = results.filter(r => r.status === 'Rejected');

    res.json({
      success: true,
      message: 'AI Shortlisting complete!',
      summary: { total: results.length, shortlisted: shortlisted.length, rejected: rejected.length, threshold: cutoff },
      results: results.sort((a, b) => b.score - a.score)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Get results ───────────────────────────────────────────────────────────
exports.getShortlistingResults = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId).populate({
      path: 'applications.student',
      populate: { path: 'user', select: 'name email' }
    });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    const all = job.applications
      .filter(a => a.aiScore != null)
      .map(a => ({
        applicationId: a._id,
        student: {
          id:         a.student?._id,
          name:       a.student?.user?.name || 'Unknown',
          email:      a.student?.user?.email,
          college:    a.student?.college,
          department: a.student?.department,
          cgpa:       a.student?.cgpa,
          skills:     a.student?.skills || []
        },
        aiScore:  a.aiScore,
        status:   a.status,
        analysis: (() => { try { return JSON.parse(a.aiAnalysis); } catch { return null; } })(),
        appliedAt: a.appliedAt
      }))
      .sort((a, b) => b.aiScore - a.aiScore);

    res.json({
      success: true,
      job: { id: job._id, title: job.title, companyName: job.companyName, threshold: job.shortlistingThreshold },
      summary: {
        total:       all.length,
        shortlisted: all.filter(r => r.status === 'Shortlisted').length,
        rejected:    all.filter(r => r.status === 'Rejected').length
      },
      shortlisted: all.filter(r => r.status === 'Shortlisted'),
      rejected:    all.filter(r => r.status === 'Rejected')
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Score single student ──────────────────────────────────────────────────
exports.scoreStudent = async (req, res) => {
  try {
    const { jobId, studentId } = req.body;
    const [job, student] = await Promise.all([
      Job.findById(jobId),
      Student.findById(studentId).populate('user', 'name email')
    ]);
    if (!job || !student) return res.status(404).json({ success: false, message: 'Job or Student not found' });
    const result = await scoreOne(student, job);
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── AI Chat ───────────────────────────────────────────────────────────────
exports.aiChat = async (req, res) => {
  try {
    const { message, studentId, jobId } = req.body;
    const anthropic = getClient();
    let context = '';

    if (studentId) {
      const s = await Student.findById(studentId).populate('user', 'name email');
      if (s) context += `\nStudent: ${s.user?.name}, ${s.college}, CGPA ${s.cgpa}, Skills: ${s.skills?.join(', ')}`;
    }
    if (jobId) {
      const j = await Job.findById(jobId);
      if (j) context += `\nJob: ${j.title} at ${j.companyName}, Skills: ${j.requiredSkills?.join(', ')}, CGPA: ${j.requiredCGPA}+`;
    }

    const msg = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 500,
      messages: [{ role: 'user', content: `You are a helpful campus placement advisor.${context}\n\nQuestion: ${message}` }]
    });

    res.json({ success: true, response: msg.content[0].text });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
