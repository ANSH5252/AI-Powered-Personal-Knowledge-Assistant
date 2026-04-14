import express from 'express';
import { chatWithAI } from '../controllers/aiController.js';

const router = express.Router();

// @desc    Query Pinecone for context and answer user chats via Huggingface/Groq
// @route   POST /api/ai/chat
router.post('/chat', chatWithAI);

export default router;