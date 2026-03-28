const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./server/models/User');
const Student = require('./server/models/Student');
const Job = require('./server/models/Job');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/placement-portal');
  console.log('Connected to MongoDB');

  // Clear existing data
  await User.deleteMany({});
  await Student.deleteMany({});
  await Job.deleteMany({});
  console.log('Cleared old data');

  // Create Admin
  const admin = await User.create({
    name: 'Admin User', email: 'admin@campus.com',
    password: 'admin123', role: 'admin', college: 'CampusHire HQ', isVerified: true
  });

  // Create Recruiter
  const recruiter = await User.create({
    name: 'Rahul Mehta', email: 'recruiter@tcs.com',
    password: 'pass123', role: 'recruiter', college: 'TCS', isVerified: true
  });

  const recruiter2 = await User.create({
    name: 'Priya Singh', email: 'recruiter@infosys.com',
    password: 'pass123', role: 'recruiter', college: 'Infosys', isVerified: true
  });

  // Create Students
  const student1 = await User.create({
    name: 'Anshul', email: 'student@iit.com',
    password: 'pass123', role: 'student', college: 'IIT Delhi', isVerified: true
  });

  const student2 = await User.create({
    name: 'Sneha Patel', email: 'sneha@nit.com',
    password: 'pass123', role: 'student', college: 'NIT Surat', isVerified: true
  });

  const student3 = await User.create({
    name: 'Vikram Sharma', email: 'vikram@vit.com',
    password: 'pass123', role: 'student', college: 'VIT Vellore', isVerified: true
  });

  // Create Student Profiles
  await Student.create({
    user: student1._id, college: 'IIT Delhi', department: 'Computer Science',
    degree: 'B.Tech', graduationYear: 2025, cgpa: 8.7, backlogs: 0,
    skills: ['Python', 'Machine Learning', 'React', 'Node.js', 'SQL', 'Docker'],
    phone: '9876543210', gender: 'Male',
    internships: [{ company: 'Google', role: 'SWE Intern', duration: 'May 2024 - Jul 2024', description: 'Worked on search ranking algorithms' }],
    projects: [{ title: 'AI Resume Parser', description: 'Built NLP-based resume parser using BERT', techStack: ['Python', 'BERT', 'FastAPI'], link: 'https://github.com/arjun/resume-parser' }],
    certifications: [{ name: 'AWS Cloud Practitioner', issuer: 'Amazon', year: 2024 }],
    linkedIn: 'https://linkedin.com/in/arjunkumar', github: 'https://github.com/arjunkumar',
    resumeText: 'Arjun Kumar - B.Tech Computer Science IIT Delhi. CGPA 8.7. Skills: Python, ML, React, Node.js. Google internship experience. Projects in AI and web development.'
  });

  await Student.create({
    user: student2._id, college: 'NIT Surat', department: 'Information Technology',
    degree: 'B.Tech', graduationYear: 2025, cgpa: 7.9, backlogs: 0,
    skills: ['Java', 'Spring Boot', 'MySQL', 'Angular', 'AWS'],
    phone: '9876543211', gender: 'Female',
    internships: [{ company: 'Wipro', role: 'Java Developer Intern', duration: 'Jun 2024 - Aug 2024', description: 'Developed microservices using Spring Boot' }],
    projects: [{ title: 'Hospital Management System', description: 'Full-stack hospital management app', techStack: ['Java', 'Spring Boot', 'MySQL', 'Angular'] }],
    resumeText: 'Sneha Patel - B.Tech IT NIT Surat. CGPA 7.9. Skills: Java, Spring Boot, MySQL, Angular, AWS. Wipro internship.'
  });

  await Student.create({
    user: student3._id, college: 'VIT Vellore', department: 'Electronics and Communication',
    degree: 'B.Tech', graduationYear: 2025, cgpa: 6.8, backlogs: 1,
    skills: ['C++', 'Embedded Systems', 'MATLAB', 'Python'],
    phone: '9876543212', gender: 'Male',
    resumeText: 'Vikram Sharma - B.Tech ECE VIT Vellore. CGPA 6.8. Skills: C++, Embedded Systems, MATLAB, Python.'
  });

  // Create Jobs
  const job1 = await Job.create({
    recruiter: recruiter._id,
    companyName: 'TCS',
    title: 'Software Engineer',
    description: 'Join TCS as a Software Engineer and work on cutting-edge projects for global clients. You will be involved in designing, developing, and maintaining software solutions.\n\nResponsibilities:\n- Develop and maintain web applications\n- Collaborate with cross-functional teams\n- Write clean, efficient code\n- Participate in code reviews',
    jobType: 'Full-time',
    location: 'Pan India',
    isRemote: false,
    ctc: '7 LPA',
    requiredSkills: ['Java', 'Python', 'SQL', 'Problem Solving'],
    requiredCGPA: 7.0,
    allowedBranches: ['CSE', 'IT', 'ECE', 'EEE', 'Mechanical'],
    allowedDegrees: ['B.Tech', 'B.E.', 'MCA'],
    graduationYears: [2025],
    maxBacklogs: 0,
    eligibilityCriteria: 'No active backlogs. Minimum 7.0 CGPA throughout academics.',
    applicationDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    driveDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
    isActive: true,
    shortlistingThreshold: 65
  });

  const job2 = await Job.create({
    recruiter: recruiter2._id,
    companyName: 'Infosys',
    title: 'Systems Engineer',
    description: 'Infosys is hiring Systems Engineers for their digital transformation division. Excellent growth opportunities and global exposure.\n\nYou will work on enterprise software solutions and digital products.',
    jobType: 'Full-time',
    location: 'Bangalore / Pune / Hyderabad',
    ctc: '6.5 LPA',
    requiredSkills: ['Java', 'C++', 'DBMS', 'OS Concepts'],
    requiredCGPA: 6.5,
    allowedBranches: ['CSE', 'IT', 'ECE', 'EEE'],
    allowedDegrees: ['B.Tech', 'B.E.'],
    graduationYears: [2025],
    maxBacklogs: 0,
    applicationDeadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
    isActive: true,
    shortlistingThreshold: 60
  });

  const job3 = await Job.create({
    recruiter: recruiter._id,
    companyName: 'TCS',
    title: 'Data Science Intern',
    description: 'TCS Digital is looking for passionate Data Science interns to work on real ML and AI projects with experienced mentors.',
    jobType: 'Internship',
    location: 'Mumbai / Remote',
    isRemote: true,
    stipend: '25000',
    requiredSkills: ['Python', 'Machine Learning', 'Pandas', 'SQL'],
    requiredCGPA: 8.0,
    allowedBranches: ['CSE', 'IT', 'Data Science'],
    graduationYears: [2025, 2026],
    maxBacklogs: 0,
    applicationDeadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    isActive: true,
    shortlistingThreshold: 70
  });

  // Add applications from students to jobs
  const studentProfile1 = await Student.findOne({ user: student1._id });
  const studentProfile2 = await Student.findOne({ user: student2._id });
  const studentProfile3 = await Student.findOne({ user: student3._id });

  job1.applications.push(
    { student: studentProfile1._id, status: 'Applied' },
    { student: studentProfile2._id, status: 'Applied' },
    { student: studentProfile3._id, status: 'Applied' }
  );
  await job1.save();

  job3.applications.push(
    { student: studentProfile1._id, status: 'Applied' },
    { student: studentProfile2._id, status: 'Applied' }
  );
  await job3.save();

  console.log('\n✅ Seed complete! Demo accounts:');
  console.log('──────────────────────────────────────');
  console.log('Admin:     admin@campus.com     / admin123');
  console.log('Recruiter: recruiter@tcs.com    / pass123');
  console.log('Recruiter: recruiter@infosys.com / pass123');
  console.log('Student:   student@iit.com      / pass123');
  console.log('Student:   sneha@nit.com        / pass123');
  console.log('Student:   vikram@vit.com       / pass123');
  console.log('──────────────────────────────────────');
  console.log('Jobs created:', 3);
  console.log('Applications created with student profiles ready for AI shortlisting!');

  await mongoose.disconnect();
}

seed().catch(e => { console.error(e); process.exit(1); });
