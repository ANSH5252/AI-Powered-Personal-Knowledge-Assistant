import express from 'express';
import { getChats, createChat, getChatById, deleteChat } from '../controllers/chatController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// @route   GET  /api/chats      — list all chats for the user
// @route   POST /api/chats      — create a new chat
router.route('/').get(protect, getChats).post(protect, createChat);

// @route   GET    /api/chats/:id — get a single chat with messages
// @route   DELETE /api/chats/:id — delete a chat
router.route('/:id').get(protect, getChatById).delete(protect, deleteChat);

export default router;
