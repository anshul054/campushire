const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload dirs exist
const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
};

const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    let uploadPath = 'server/uploads/';
    if (file.fieldname === 'resume') uploadPath += 'resumes/';
    else if (file.fieldname === 'profilePhoto') uploadPath += 'photos/';
    else if (file.fieldname === 'companyLogo') uploadPath += 'logos/';
    ensureDir(uploadPath);
    cb(null, uploadPath);
  },
  filename: function(req, file, cb) {
    const uniqueName = `${req.user.id}-${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'resume') {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files allowed for resume'), false);
  } else if (file.fieldname === 'profilePhoto' || file.fieldname === 'companyLogo') {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files allowed'), false);
  } else {
    cb(null, true);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

module.exports = upload;
