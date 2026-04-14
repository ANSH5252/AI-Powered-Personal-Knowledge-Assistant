import express from 'express';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

// @desc    Upload a single PDF file
// @route   POST /api/upload
// @access  Public (for now)
router.post('/', upload.single('pdf'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded or invalid file type.' });
  }
  
  res.status(200).json({
    message: 'PDF uploaded successfully!',
    filePath: req.file.path,
    fileName: req.file.filename
  });
});

export default router;