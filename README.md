# 🎓 CampusHire — AI-Powered Campus Placement Portal

A full-stack campus placement portal with intelligent AI-based resume shortlisting for students and recruiters.

---

## 🗂 Folder Structure

```
placement-portal/
├── server/                        ← Node.js + Express Backend
│   ├── index.js                   ← Main server entry point
│   ├── models/
│   │   ├── User.js                ← Auth model (student/recruiter/admin)
│   │   ├── Student.js             ← Full student profile + resume
│   │   └── Job.js                 ← Job postings + applications
│   ├── controllers/
│   │   ├── authController.js      ← Register / Login / Me
│   │   ├── studentController.js   ← Profile CRUD + resume upload
│   │   ├── jobController.js       ← Post jobs / Apply / Applications
│   │   ├── aiController.js        ← AI shortlisting engine
│   │   └── adminController.js     ← Dashboard stats / User management
│   ├── routes/
│   │   ├── auth.js
│   │   ├── students.js
│   │   ├── jobs.js
│   │   ├── ai.js
│   │   ├── recruiters.js
│   │   └── admin.js
│   ├── middleware/
│   │   ├── auth.js                ← JWT protect + role authorization
│   │   └── upload.js              ← Multer file upload (PDF/images)
│   └── uploads/                   ← Auto-created for file storage
│
├── client/                        ← React Frontend
│   └── src/
│       ├── App.jsx                ← Routes + role-based navigation
│       ├── context/
│       │   └── AuthContext.jsx    ← Global auth state
│       ├── utils/
│       │   └── api.js             ← Axios with JWT interceptor
│       ├── styles/
│       │   └── global.css         ← Complete dark theme design system
│       ├── components/shared/
│       │   ├── StudentLayout.jsx
│       │   ├── RecruiterLayout.jsx
│       │   └── AdminLayout.jsx
│       └── pages/
│           ├── auth/              ← Login, Register
│           ├── student/           ← Dashboard, Profile, Jobs, AppliedJobs
│           ├── recruiter/         ← Dashboard, PostJob, MyJobs, ShortlistingDashboard
│           └── admin/             ← AdminDashboard, ManageUsers
│
├── seed.js                        ← Demo data seeder
├── .env                           ← Environment variables
├── .gitignore
└── package.json
```

---

## ⚙️ Setup Instructions

### Step 1: Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- Anthropic API Key from [console.anthropic.com](https://console.anthropic.com)

### Step 2: Clone & Configure
```bash
cd placement-portal

# Edit .env file
nano .env
```

Fill in your `.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/placement-portal
JWT_SECRET=any_random_secret_string_here
JWT_EXPIRE=7d
ANTHROPIC_API_KEY=sk-ant-api03-your-key-here
CLIENT_URL=http://localhost:3000
```

### Step 3: Install Dependencies
```bash
# Install server + client dependencies
npm run install-all
```

### Step 4: Seed Demo Data
```bash
# Start MongoDB first, then run:
node seed.js
```

### Step 5: Start the App
```bash
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

---

## 🔐 Demo Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@campus.com | admin123 |
| Recruiter (TCS) | recruiter@tcs.com | pass123 |
| Recruiter (Infosys) | recruiter@infosys.com | pass123 |
| Student (IIT) | student@iit.com | pass123 |
| Student (NIT) | sneha@nit.com | pass123 |
| Student (VIT) | vikram@vit.com | pass123 |

---

## 🚀 How the AI Shortlisting Works

1. **Recruiter posts a job** with required skills, CGPA cutoff, branches, etc.
2. **Students apply** for the job (their resume PDF is parsed automatically)
3. **Recruiter clicks "Run AI Shortlisting"** on the job dashboard
4. **Claude AI analyzes each student** against job requirements:
   - Skills match (0-30 pts)
   - Academic eligibility / CGPA / backlogs (0-25 pts)
   - Experience relevance / internships / projects (0-25 pts)
   - Overall profile fit (0-20 pts)
5. **Students above threshold** are automatically marked "Shortlisted"
6. **Recruiter sees ranked list** with AI score, breakdown, strengths, gaps, and recommendation

---

## 🛠 API Endpoints

### Auth
- `POST /api/auth/register` — Register user
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Get current user

### Students
- `GET /api/students/profile` — Get my profile
- `PUT /api/students/profile` — Update profile + upload resume
- `GET /api/students/applied-jobs` — My applications
- `GET /api/students` — All students (admin/recruiter)

### Jobs
- `GET /api/jobs` — Browse all active jobs
- `POST /api/jobs` — Post a job (recruiter)
- `GET /api/jobs/:id` — Job details
- `POST /api/jobs/:id/apply` — Apply (student)
- `GET /api/jobs/:id/applications` — All applicants (recruiter)
- `PUT /api/jobs/:id/application-status` — Update status

### AI
- `POST /api/ai/shortlist` — Run AI shortlisting for a job
- `GET /api/ai/shortlist/:jobId` — Get shortlisting results
- `POST /api/ai/chat` — AI advisor chat

### Admin
- `GET /api/admin/dashboard` — Platform stats
- `GET /api/admin/users` — All users
- `PUT /api/admin/users/:id/toggle` — Activate/deactivate user

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6 |
| Styling | Custom CSS (dark theme design system) |
| Charts | Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT (JSON Web Tokens) |
| AI | Anthropic Claude (claude-sonnet) |
| File Upload | Multer |
| PDF Parse | pdf-parse |
| Security | Helmet, express-rate-limit, bcryptjs |

---

## 🌐 Deployment (GitHub → Production)

```bash
# Push to GitHub
git init
git add .
git commit -m "Initial commit - CampusHire AI Placement Portal"
git remote add origin https://github.com/YOUR_USERNAME/campushire.git
git push -u origin main
```

For production deployment:
- **Backend**: Railway, Render, or Heroku
- **Frontend**: Vercel or Netlify (set `REACT_APP_API_URL` env var)
- **Database**: MongoDB Atlas (free tier)
