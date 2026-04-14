import express from 'express';
import upload from '../middleware/uploadMiddleware.js';
import { uploadDocuments } from '../controllers/uploadController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Upload multiple PDFs, chunk, embed, sync to Pinecone and MongoDB
// @route   POST /api/upload
router.post('/', protect, upload, uploadDocuments);

export default router;