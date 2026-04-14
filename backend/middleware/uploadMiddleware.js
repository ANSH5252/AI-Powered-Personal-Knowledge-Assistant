import multer from 'multer';
import path from 'path';

// 1. Set Storage Engine (Where and how to save)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    // Adds a timestamp to the filename to prevent overwriting
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

// 2. Set File Filter (Security: Only allow PDFs)
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDFs are allowed!'), false);
  }
};

// 3. Initialize Multer
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // Sets a strict 10MB limit
});

export default upload;