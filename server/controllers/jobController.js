const Job     = require('../models/Job');
const Student = require('../models/Student');

exports.createJob = async (req, res) => {
  try {
    const parseArr = v => { if (!v) return []; if (Array.isArray(v)) return v; try { return JSON.parse(v); } catch { return []; }};
    const data = {
      recruiter:             req.user.id,
      companyName:           req.body.companyName,
      title:                 req.body.title,
      description:           req.body.description,
      jobType:               req.body.jobType || 'Full-time',
      location:              req.body.location,
      isRemote:              req.body.isRemote === 'true' || req.body.isRemote === true,
      ctc:                   req.body.ctc || '',
      stipend:               req.body.stipend || '',
      requiredSkills:        parseArr(req.body.requiredSkills),
      requiredCGPA:          parseFloat(req.body.requiredCGPA) || 0,
      maxBacklogs:           parseInt(req.body.maxBacklogs) || 0,
      allowedBranches:       parseArr(req.body.allowedBranches),
      allowedDegrees:        parseArr(req.body.allowedDegrees),
      graduationYears:       parseArr(req.body.graduationYears).map(Number),
      eligibilityCriteria:   req.body.eligibilityCriteria || '',
      applicationDeadline:   req.body.applicationDeadline,
      shortlistingThreshold: parseInt(req.body.shortlistingThreshold) || 60,
    };
    if (req.body.driveDate) data.driveDate = req.body.driveDate;
    if (req.file) data.companyLogo = req.file.path;

    const job = await Job.create(data);
    res.status(201).json({ success: true, job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getJobs = async (req, res) => {
  try {
    const filter = { isActive: true };
    if (req.query.search) {
      filter.$or = [
        { title:       { $regex: req.query.search, $options: 'i' } },
        { companyName: { $regex: req.query.search, $options: 'i' } }
      ];
    }
    if (req.query.jobType)  filter.jobType  = req.query.jobType;
    if (req.query.location) filter.location = { $regex: req.query.location, $options: 'i' };

    const jobs = await Job.find(filter)
      .select('-applications')
      .populate('recruiter', 'name email')
      .sort('-createdAt');
    res.json({ success: true, count: jobs.length, jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('recruiter', 'name email');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    res.json({ success: true, job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.applyJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job)          return res.status(404).json({ success: false, message: 'Job not found' });
    if (!job.isActive) return res.status(400).json({ success: false, message: 'Job is no longer active' });
    if (new Date() > new Date(job.applicationDeadline))
      return res.status(400).json({ success: false, message: 'Application deadline has passed' });

    const student = await Student.findOne({ user: req.user.id });
    if (!student) return res.status(400).json({ success: false, message: 'Complete your profile first' });

    if (job.applications.find(a => a.student?.toString() === student._id.toString()))
      return res.status(400).json({ success: false, message: 'You have already applied for this job' });

    job.applications.push({ student: student._id, status: 'Applied' });
    await job.save();
    res.json({ success: true, message: 'Applied successfully!' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ recruiter: req.user.id }).sort('-createdAt');
    res.json({ success: true, jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getJobApplications = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate({
      path: 'applications.student',
      populate: { path: 'user', select: 'name email' }
    });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.recruiter.toString() !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorized' });
    res.json({ success: true, job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId, status } = req.body;
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    const app = job.applications.id(applicationId);
    if (!app) return res.status(404).json({ success: false, message: 'Application not found' });
    app.status = status;
    await job.save();
    res.json({ success: true, message: 'Status updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
