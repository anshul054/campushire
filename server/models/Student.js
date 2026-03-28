const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  
  // Personal Info
  phone: { type: String },
  dateOfBirth: { type: Date },
  gender: { type: String, enum: ['Male', 'Female', 'Other'] },
  address: { type: String },
  profilePhoto: { type: String },
  
  // Academic Info
  college: { type: String, required: true },
  department: { type: String, required: true },
  degree: { type: String, required: true },
  graduationYear: { type: Number, required: true },
  cgpa: { type: Number, min: 0, max: 10 },
  backlogs: { type: Number, default: 0 },
  
  // Resume
  resume: { type: String }, // file path
  resumeText: { type: String }, // extracted text from PDF
  
  // Skills
  skills: [{ type: String }],
  
  // Experience
  internships: [{
    company: String,
    role: String,
    duration: String,
    description: String
  }],
  
  // Projects
  projects: [{
    title: String,
    description: String,
    techStack: [String],
    link: String
  }],
  
  // Certifications
  certifications: [{
    name: String,
    issuer: String,
    year: Number
  }],
  
  // Social Links
  linkedIn: { type: String },
  github: { type: String },
  portfolio: { type: String },
  
  // AI Score Cache
  aiScores: [{
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
    score: Number,
    analysis: String,
    shortlisted: Boolean,
    scoredAt: { type: Date, default: Date.now }
  }],
  
  // Status
  isPlaced: { type: Boolean, default: false },
  placedCompany: { type: String },
  
  updatedAt: { type: Date, default: Date.now }
});

studentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Student', studentSchema);
