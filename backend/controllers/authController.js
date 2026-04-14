import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { OAuth2Client } from 'google-auth-library';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'secret123', {
        expiresIn: '30d',
    });
};

export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Please add all fields' });
        }

        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({
            name,
            email,
            password,
        });

        if (user) {
            res.status(201).json({
                _id: user.id,
                name: user.name,
                email: user.email,
                token: generateToken(user._id),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (user && user.authProvider === 'google' && !password) {
            return res.status(400).json({ message: 'Please sign in with Google' });
        }

        if (user && user.authProvider === 'local' && (await user.matchPassword(password))) {
            res.json({
                _id: user.id,
                name: user.name,
                email: user.email,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export const getMe = async (req, res) => {
    res.status(200).json(req.user);
};

export const googleAuth = async (req, res) => {
    try {
        const { credential } = req.body;
        
        let ticket;
        try {
            ticket = await googleClient.verifyIdToken({
                idToken: credential,
                audience: process.env.GOOGLE_CLIENT_ID,
            });
        } catch (verifyError) {
             console.error("Google Token Verification Error:", verifyError);
             return res.status(401).json({ message: 'Invalid Google token' });
        }

        const payload = ticket.getPayload();
        if (!payload) return res.status(401).json({ message: 'Invalid payload from Google' });
        
        const { sub: googleId, email, name, picture: avatar } = payload;
        
        let user = await User.findOne({ email });

        if (user) {
            // Unify account if missing google metrics
            if (!user.googleId) {
                user.googleId = googleId;
                user.authProvider = 'google';
                if (!user.avatar) user.avatar = avatar;
                await user.save();
            }
            
            res.status(200).json({
                _id: user.id,
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                token: generateToken(user._id),
            });
        } else {
            // Create brand new Google User
            user = await User.create({
                name,
                email,
                googleId,
                avatar,
                authProvider: 'google'
            });
            
            res.status(201).json({
                _id: user.id,
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                token: generateToken(user._id),
            });
        }
        
    } catch (error) {
        console.error("Google Auth Backend Error:", error);
        res.status(500).json({ message: 'Server error during Google auth' });
    }
};
