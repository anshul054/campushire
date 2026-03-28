const express = require('express');
const router  = express.Router();
const { scoreStudent, runShortlisting, getShortlistingResults, aiChat } = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/auth');

router.post('/score',             protect, authorize('recruiter','admin'), scoreStudent);
router.post('/shortlist',         protect, authorize('recruiter','admin'), runShortlisting);
router.get('/shortlist/:jobId',   protect, authorize('recruiter','admin'), getShortlistingResults);
router.post('/chat',              protect, aiChat);

module.exports = router;
