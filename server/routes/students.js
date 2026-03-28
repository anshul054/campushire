const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getAllStudents, getAppliedJobs } = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/profile', protect, authorize('student'), getProfile);
router.put('/profile', protect, authorize('student'),
  upload.fields([{ name: 'resume', maxCount: 1 }, { name: 'profilePhoto', maxCount: 1 }]),
  updateProfile
);
router.get('/applied-jobs', protect, authorize('student'), getAppliedJobs);
router.get('/', protect, authorize('recruiter', 'admin'), getAllStudents);

module.exports = router;
