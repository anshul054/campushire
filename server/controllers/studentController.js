const Student  = require('../models/Student');
const path     = require('path');
const fs       = require('fs');

// Safely parse PDF text
async function extractPdfText(filePath) {
  try {
    const pdfParse = require('pdf-parse');
    const buf = fs.readFileSync(filePath);
    const data = await pdfParse(buf);
    return data.text || '';
  } catch (e) {
    console.error('PDF parse error:', e.message);
    return '';
  }
}

exports.getProfile = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id }).populate('user', 'name email college');
    if (!student) return res.status(404).json({ success: false, message: 'Profile not found' });
    res.json({ success: true, student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const safe = (v, fallback = '') => (v === undefined || v === null ? fallback : v);
    const parseArr = (v) => {
      if (!v) return [];
      if (Array.isArray(v)) return v;
      try { return JSON.parse(v); } catch { return []; }
    };

    const update = {
      phone:          safe(req.body.phone),
      gender:         safe(req.body.gender),
      address:        safe(req.body.address),
      college:        safe(req.body.college),
      department:     safe(req.body.department),
      degree:         safe(req.body.degree),
      graduationYear: parseInt(req.body.graduationYear) || new Date().getFullYear()+1,
      cgpa:           parseFloat(req.body.cgpa) || 0,
      backlogs:       parseInt(req.body.backlogs) || 0,
      skills:         parseArr(req.body.skills),
      internships:    parseArr(req.body.internships),
      projects:       parseArr(req.body.projects),
      certifications: parseArr(req.body.certifications),
      linkedIn:       safe(req.body.linkedIn),
      github:         safe(req.body.github),
      portfolio:      safe(req.body.portfolio),
    };

    if (req.body.dateOfBirth) update.dateOfBirth = new Date(req.body.dateOfBirth);

    if (req.files?.profilePhoto?.[0]) update.profilePhoto = req.files.profilePhoto[0].path;
    if (req.files?.resume?.[0]) {
      update.resume = req.files.resume[0].path;
      update.resumeText = await extractPdfText(req.files.resume[0].path);
    }

    const student = await Student.findOneAndUpdate(
      { user: req.user.id }, update,
      { new: true, upsert: true, runValidators: false }
    ).populate('user', 'name email college');

    res.json({ success: true, student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllStudents = async (req, res) => {
  try {
    const filter = {};
    if (req.query.college)        filter.college    = { $regex: req.query.college, $options: 'i' };
    if (req.query.department)     filter.department = { $regex: req.query.department, $options: 'i' };
    if (req.query.minCGPA)        filter.cgpa       = { $gte: parseFloat(req.query.minCGPA) };
    if (req.query.graduationYear) filter.graduationYear = parseInt(req.query.graduationYear);

    const students = await Student.find(filter)
      .populate('user', 'name email')
      .select('-resumeText -aiScores');
    res.json({ success: true, count: students.length, students });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAppliedJobs = async (req, res) => {
  try {
    const Job     = require('../models/Job');
    const student = await Student.findOne({ user: req.user.id });
    if (!student) return res.status(404).json({ success: false, message: 'Profile not found' });

    const jobs = await Job.find({ 'applications.student': student._id })
      .select('title companyName location jobType ctc applicationDeadline applications');

    const result = jobs.map(job => {
      const myApp = job.applications.find(a => a.student?.toString() === student._id.toString());
      return {
        _id: job._id, title: job.title, companyName: job.companyName,
        location: job.location, jobType: job.jobType, ctc: job.ctc,
        applicationDeadline: job.applicationDeadline,
        status: myApp?.status || 'Applied',
        aiScore: myApp?.aiScore ?? null,
        appliedAt: myApp?.appliedAt
      };
    });

    res.json({ success: true, appliedJobs: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
