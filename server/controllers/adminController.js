const User    = require('../models/User');
const Student = require('../models/Student');
const Job     = require('../models/Job');

exports.getDashboardStats = async (req, res) => {
  try {
    const [totalStudents, totalRecruiters, totalJobs, activeJobs, placedStudents] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'recruiter' }),
      Job.countDocuments(),
      Job.countDocuments({ isActive: true }),
      Student.countDocuments({ isPlaced: true })
    ]);

    const [recentJobs, recentStudents, collegeWise] = await Promise.all([
      Job.find().sort('-createdAt').limit(5).select('title companyName createdAt isActive'),
      User.find({ role: 'student' }).sort('-createdAt').limit(5).select('name email college createdAt'),
      Student.aggregate([
        { $match: { college: { $ne: '' } } },
        { $group: { _id: '$college', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ])
    ]);

    res.json({
      success: true,
      stats: { totalStudents, totalRecruiters, totalJobs, activeJobs, placedStudents },
      recentJobs, recentStudents, collegeWise
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    const users = await User.find(filter).sort('-createdAt');
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.toggleUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.isVerified = !user.isVerified;
    await user.save();
    res.json({ success: true, message: `User ${user.isVerified ? 'activated' : 'deactivated'}`, isVerified: user.isVerified });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ success: false, message: 'Cannot delete admin' });
    if (user.role === 'student') await Student.findOneAndDelete({ user: user._id });
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
