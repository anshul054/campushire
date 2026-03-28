const express = require('express');
const router = express.Router();
const {
  createJob, getJobs, getJob, applyJob,
  getMyJobs, getJobApplications, updateApplicationStatus
} = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', protect, getJobs);
router.get('/my-jobs', protect, authorize('recruiter'), getMyJobs);
router.post('/', protect, authorize('recruiter'), upload.single('companyLogo'), createJob);
router.get('/:id', protect, getJob);
router.post('/:id/apply', protect, authorize('student'), applyJob);
router.get('/:id/applications', protect, authorize('recruiter', 'admin'), getJobApplications);
router.put('/:id/application-status', protect, authorize('recruiter', 'admin'), updateApplicationStatus);

module.exports = router;
