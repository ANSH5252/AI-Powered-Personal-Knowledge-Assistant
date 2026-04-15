import Chat from '../models/Chat.js';

// @desc    Get all chats for the logged-in user
// @route   GET /api/chats
export const getChats = async (req, res) => {
    try {
        const chats = await Chat.find({ userId: req.user._id })
            .select('title updatedAt')
            .sort({ updatedAt: -1 });
        res.status(200).json(chats);
    } catch (error) {
        console.error('Get Chats Error:', error);
        res.status(500).json({ message: 'Failed to fetch chats', error: error.message });
    }
};

// @desc    Create a new empty chat
// @route   POST /api/chats
export const createChat = async (req, res) => {
    try {
        const chat = await Chat.create({
            userId: req.user._id,
            title: req.body.title || 'New Chat',
            messages: [],
        });
        res.status(201).json({ _id: chat._id, title: chat.title, updatedAt: chat.updatedAt });
    } catch (error) {
        console.error('Create Chat Error:', error);
        res.status(500).json({ message: 'Failed to create chat', error: error.message });
    }
};

// @desc    Get a single chat with all messages
// @route   GET /api/chats/:id
export const getChatById = async (req, res) => {
    try {
        const chat = await Chat.findOne({ _id: req.params.id, userId: req.user._id });
        if (!chat) {
            return res.status(404).json({ message: 'Chat not found' });
        }
        res.status(200).json(chat);
    } catch (error) {
        console.error('Get Chat Error:', error);
        res.status(500).json({ message: 'Failed to fetch chat', error: error.message });
    }
};

// @desc    Delete a chat
// @route   DELETE /api/chats/:id
export const deleteChat = async (req, res) => {
    try {
        const chat = await Chat.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
        if (!chat) {
            return res.status(404).json({ message: 'Chat not found' });
        }
        res.status(200).json({ message: 'Chat deleted' });
    } catch (error) {
        console.error('Delete Chat Error:', error);
        res.status(500).json({ message: 'Failed to delete chat', error: error.message });
    }
};
