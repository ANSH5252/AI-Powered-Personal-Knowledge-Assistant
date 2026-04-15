import express from 'express';
import { createTextNote } from '../controllers/textNoteController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Save a text note, chunk, embed, sync to Pinecone and MongoDB
// @route   POST /api/notes
router.post('/', protect, createTextNote);

export default router;
