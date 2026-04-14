import express from 'express';
import { summarizeDocument } from '../controllers/aiController.js';

const router = express.Router();

// @desc    Process a PDF file and return an AI summary
// @route   POST /api/ai/summarize
router.post('/summarize', summarizeDocument);

export default router;