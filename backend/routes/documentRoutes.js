import express from 'express';
import { getAllDocuments, deleteDocument } from '../controllers/documentController.js';

const router = express.Router();

// @desc    Get all uploaded documents
// @route   GET /api/documents
router.get('/', getAllDocuments);

// @desc    Delete a document completely (mongo, pinecone, and local file)
// @route   DELETE /api/documents/:id
router.delete('/:id', deleteDocument);

export default router;
