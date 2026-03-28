const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  companyName: { type: String, required: true },
  companyLogo: { type: String },
  
  // Job Details
  title: { type: String, required: true },
  description: { type: String, required: true },
  jobType: { type: String, enum: ['Full-time', 'Internship', 'Part-time', 'Contract'], default: 'Full-time' },
  location: { type: String, required: true },
  isRemote: { type: Boolean, default: false },
  
  // Requirements
  requiredSkills: [{ type: String }],
  requiredCGPA: { type: Number, default: 0 },
  allowedBranches: [{ type: String }],
  allowedDegrees: [{ type: String }],
  graduationYears: [{ type: Number }],
  maxBacklogs: { type: Number, default: 0 },
  
  // Package
  ctc: { type: String },
  stipend: { type: String },
  
  // Eligibility
  eligibilityCriteria: { type: String },
  
  // Dates
  applicationDeadline: { type: Date, required: true },
  driveDate: { type: Date },
  
  // Applications
  applications: [{
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    appliedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['Applied', 'Shortlisted', 'Rejected', 'Selected', 'Interviewing'], default: 'Applied' },
    aiScore: { type: Number },
    aiAnalysis: { type: String }
  }],
  
  // Status
  isActive: { type: Boolean, default: true },
  isShortlistingDone: { type: Boolean, default: false },
  shortlistingThreshold: { type: Number, default: 60 }, // AI score threshold
  
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Job', jobSchema);
