import express from 'express';
import upload from '../middleware/uploadMiddleware.js';
import { uploadDocuments } from '../controllers/uploadController.js';

const router = express.Router();

// @desc    Upload multiple PDFs, chunk, embed, sync to Pinecone and MongoDB
// @route   POST /api/upload
router.post('/', upload, uploadDocuments);

export default router;