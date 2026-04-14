import express from 'express';
import { getAllDocuments, deleteDocument } from '../controllers/documentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Get all uploaded documents
// @route   GET /api/documents
router.get('/', protect, getAllDocuments);

// @desc    Delete a document completely (mongo, pinecone, and local file)
// @route   DELETE /api/documents/:id
router.delete('/:id', protect, deleteDocument);

export default router;
