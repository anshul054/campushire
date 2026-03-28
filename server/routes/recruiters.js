const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Job = require('../models/Job');

router.get('/dashboard', protect, authorize('recruiter'), async (req, res) => {
  try {
    const jobs = await Job.find({ recruiter: req.user.id });
    const totalApplications = jobs.reduce((s, j) => s + j.applications.length, 0);
    const shortlisted        = jobs.reduce((s, j) => s + j.applications.filter(a => a.status === 'Shortlisted').length, 0);
    const selected           = jobs.reduce((s, j) => s + j.applications.filter(a => a.status === 'Selected').length, 0);
    res.json({ success: true, stats: { totalJobs: jobs.length, totalApplications, shortlisted, selected } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
